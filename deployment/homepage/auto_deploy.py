#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Deploy the published homepage image when it changes. Run every minute by a systemd timer on the VM."""
import fcntl
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

IMAGE = 'ghcr.io/it-cotato/cotato-homepage-frontend:production'
DEPLOY = '/usr/local/sbin/cotato-homepage-frontend-deploy'
FRONTEND_PORT = '13701'
STATE = Path('/var/lib/cotato/homepage-auto-deploy')
# Only containers and images carrying this label are ever cleaned up. Manual releases are kept.
BUILD_LABEL = 'cotato.homepage.build=github-actions'


def log(message):
    print('[homepage-auto-deploy] ' + message, flush=True)


def docker(*args, timeout=60):
    result = subprocess.run(['docker', *args], capture_output=True, text=True, timeout=timeout)
    if result.returncode:
        raise RuntimeError('docker ' + args[0] + ' failed: ' + result.stderr.strip()[-300:])
    return result.stdout.strip()


def pull():
    """The image is public, so pull anonymously and never touch saved registry logins."""
    with tempfile.TemporaryDirectory(prefix='cotato-empty-docker-config-') as config:
        result = subprocess.run(['docker', '--config', config, 'pull', '--quiet', IMAGE],
                                capture_output=True, text=True, timeout=600)
    if result.returncode:
        raise RuntimeError('Image pull failed: ' + result.stderr.strip()[-300:])


def inspect_one(kind, name):
    return json.loads(docker(kind, 'inspect', name))[0]


def running_frontend():
    ids = docker('ps', '--no-trunc', '--quiet', '--filter', 'publish=' + FRONTEND_PORT).split()
    if len(ids) != 1:
        raise RuntimeError('Exactly one running homepage frontend is expected.')
    return inspect_one('container', ids[0])


def run_deploy(image_id, release, mode):
    return subprocess.run([DEPLOY, '--image', image_id, '--release', release, mode], timeout=600).returncode == 0


def clean_up(current):
    """Keep the running frontend and its newest backup; drop older ones this automation created."""
    prefix = current['Name'].lstrip('/') + '-backup-'
    ids = docker('ps', '--all', '--no-trunc', '--quiet', '--filter', 'status=exited',
                 '--filter', 'label=' + BUILD_LABEL).split()
    backups = [c for c in (inspect_one('container', i) for i in ids) if c['Name'].lstrip('/').startswith(prefix)]
    backups.sort(key=lambda c: c['State']['FinishedAt'], reverse=True)
    for old in backups[1:]:
        docker('rm', old['Id'])
    # Docker refuses to remove an image any container still uses, so the backup's image is safe.
    keep = {current['Image']} | {c['Image'] for c in backups[:1]}
    for image_id in set(docker('images', '--no-trunc', '--quiet', '--filter', 'label=' + BUILD_LABEL).split()) - keep:
        try:
            docker('image', 'rm', image_id)
        except RuntimeError:
            log('An unused image could not be removed and was left in place.')


def run():
    STATE.mkdir(parents=True, exist_ok=True)
    failed_mark = STATE / 'failed-image'
    pull()
    image = inspect_one('image', IMAGE)
    image_id = image['Id']
    if running_frontend()['Image'] == image_id:
        return
    # A version that already failed is not retried, so one bad release cannot restart the site every minute.
    if failed_mark.exists() and failed_mark.read_text().strip() == image_id:
        return
    revision = ((image.get('Config') or {}).get('Labels') or {}).get('org.opencontainers.image.revision', '')
    if not re.fullmatch(r'[0-9a-f]{40}', revision):
        raise RuntimeError('The published image has no source revision.')
    release = 'main-' + revision[:12]
    log('New version found: ' + release)
    # A refused check has not touched the site (for example the API is restarting), so try again next minute.
    if not run_deploy(image_id, release, '--check'):
        raise RuntimeError('Preflight was refused; the current site keeps running.')
    # Recorded before the replacement, so an interrupted attempt also counts as failed.
    failed_mark.write_text(image_id + '\n')
    if not run_deploy(image_id, release, '--apply'):
        raise RuntimeError('Deployment failed and will not be retried. After fixing the cause, delete '
                           + str(failed_mark) + ' or release a new version.')
    failed_mark.unlink()
    log('Deployed ' + release)
    clean_up(running_frontend())


def main():
    if os.geteuid() != 0:
        raise SystemExit('Run this with administrator privileges.')
    with open('/run/lock/cotato-homepage-auto-deploy.lock', 'w') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            return log('Another run is in progress.')
        try:
            run()
        except (RuntimeError, OSError, subprocess.TimeoutExpired) as error:
            log(str(error))
            raise SystemExit(1)


if __name__ == '__main__':
    main()

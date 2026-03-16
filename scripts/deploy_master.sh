#!/bin/bash

set -e
sudo /bin/systemctl stop tanksplash.service
export NVM_DIR="/home/flic/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"  # This loads nvm
cd /home/flic/tanksplash.com
git reset --hard HEAD
git clean -fd
git checkout master
git pull origin master
/usr/bin/yarn
/usr/bin/yarn build:production
/usr/bin/yarn compile
sudo /bin/systemctl restart tanksplash.service



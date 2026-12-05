#!/usr/bin/env bash
# Helper script to build an Android APK using Buildozer in Docker
# Usage: ./build_apk.sh

set -e
PWD_HOST=$(pwd)
IMAGE=kivy/buildozer

# If Docker image isn't present, pull it
if [[ "$(docker images -q $IMAGE 2> /dev/null)" == "" ]]; then
	echo "Pulling $IMAGE..."
	docker pull $IMAGE
fi

echo "Running buildozer android debug in Docker..."
docker run --rm -it -v "$PWD_HOST:/home/user/app" -w /home/user/app $IMAGE /bin/bash -lc "buildozer android debug"

echo "When finished, APK will be in ./bin/"


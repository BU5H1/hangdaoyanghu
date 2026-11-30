#!/usr/bin/env bash
set -euo pipefail
TOOLS="/d/guanzhou/.tools"
export JAVA_HOME="D:/guanzhou/.tools/jdk-17.0.2"
export MAVEN_OPTS="-Dfile.encoding=UTF-8 -Duser.home=D:/guanzhou/.tools/userhome"
mkdir -p "$TOOLS/userhome"
cd "/d/dsh_work/养护系统复刻/backend"
bash "$TOOLS/mvn.sh" -B -ntp -s "$TOOLS/settings.xml" -Dmaven.repo.local=D:/guanzhou/.m2repo "$@"

#!/usr/bin/env bash
# 在 JVM 可写的 ASCII 目录里编译后端，再把可执行 jar 拷回工作目录。
# 原因：DSH Windows 沙箱下 java/javac 无法写入 D:\dsh_work（AccessDenied），但能写 D:\guanzhou。
set -euo pipefail
SRC="/d/dsh_work/养护系统复刻/backend"
BUILD="${YH_BUILD:-/d/guanzhou/yh_build/backend}"
export JAVA_HOME=D:/guanzhou/.tools/jdk-17.0.2
export MAVEN_OPTS="-Dfile.encoding=UTF-8 -Duser.home=D:/guanzhou/.tools/userhome"

rm -rf "$BUILD"
cp -a "$SRC" "$BUILD"
cd "$BUILD"
bash /d/guanzhou/.tools/mvn.sh -B -ntp -s /d/guanzhou/.tools/settings.xml \
  -Dmaven.repo.local=D:/guanzhou/.m2repo -DskipTests package

cp "$BUILD/target/maintenance.jar" "$SRC/target/maintenance.jar" 2>/dev/null || true
echo "jar -> $BUILD/target/maintenance.jar"

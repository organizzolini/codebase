# shellcheck shell=sh
# Sourced by each Dockerfile step that downloads. Behind a gateway that re-signs
# TLS, the build secret `ca-bundle` holds the certificates to trust, for that
# step only. CMake, in vcpkg's CRoaring port, reads only SSL_CERT_FILE.
if [ -f /run/secrets/ca-bundle ]; then
  export CURL_CA_BUNDLE=/run/secrets/ca-bundle GIT_SSL_CAINFO=/run/secrets/ca-bundle
  export SSL_CERT_FILE=/run/secrets/ca-bundle
  # /dev/shm is a step's own memory, so apt's setting reaches no layer.
  export APT_CONFIG=/dev/shm/apt-ca-bundle.conf
  echo 'Acquire::https::CaInfo "/run/secrets/ca-bundle";' > "${APT_CONFIG}"
fi

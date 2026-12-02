# LosslessCut built from this repo, with Electron and FFmpeg from nixpkgs.
#
# The app expects the layout of an electron-builder build (FFmpeg, locales and logs are found through
# `process.resourcesPath` and `app.isPackaged`), so it's packed with electron-builder `--dir`, using a copy of the
# nixpkgs Electron instead of a downloaded one, like the Flathub build does.
{
  lib,
  stdenv,
  nodejs_22,
  yarn-berry_4,
  electron,
  ffmpeg,
}:

let
  yarn-berry = yarn-berry_4.override { nodejs = nodejs_22; };
  packageJson = lib.importJSON ../package.json;
  arch = if stdenv.hostPlatform.isAarch64 then "arm64" else "x64";
  root = ../.;
in
stdenv.mkDerivation (finalAttrs: {
  pname = "losslesscut";
  inherit (packageJson) version;

  # leave out what the build doesn't use, so e.g. a change to the docs doesn't rebuild the app
  src = lib.fileset.toSource {
    inherit root;
    fileset = lib.fileset.difference (lib.fileset.gitTracked root) (lib.fileset.unions [
      ../website
      ../docs
      ../.github
      ../store-release-notes
      ../test-manual
      ../nix
      ../flake.nix
      ../flake.lock
    ]);
  };

  missingHashes = ./missing-hashes.json;
  offlineCache = yarn-berry.fetchYarnBerryDeps {
    inherit (finalAttrs) src missingHashes;
    # update when yarn.lock changes: set to lib.fakeHash, build, and use the hash from the error
    hash = "sha256-NQBQCpcq06hRw6S5leppA8g93uG9vrPZnukoVdIquPc=";
  };

  nativeBuildInputs = [
    nodejs_22
    yarn-berry
    yarn-berry.yarnBerryConfigHook
  ];

  env = {
    ELECTRON_SKIP_BINARY_DOWNLOAD = "1";
  };

  # The copied Electron binaries are already patched by nixpkgs. Shrinking their RPATH would remove the paths of
  # libraries that Chromium dlopen()s at runtime (e.g. libGL, libvulkan).
  dontPatchELF = true;

  buildPhase = ''
    runHook preBuild

    yarn build

    # electron-builder modifies (fuses) and renames the Electron binary, so give it a writable copy
    cp -r ${electron.dist} electron-dist
    chmod -R u+w electron-dist

    # see `extraResources` in package.json and script/afterPack.ts
    mkdir -p ffmpeg/linux-${arch}/lib
    ln -s ${lib.getExe' ffmpeg "ffmpeg"} ${lib.getExe' ffmpeg "ffprobe"} ffmpeg/linux-${arch}/lib/

    yarn electron-builder --linux --dir --${arch} \
      -c.electronDist=electron-dist \
      -c.electronVersion=${electron.version} \
      -c.npmRebuild=false

    runHook postBuild
  '';

  installPhase = ''
    runHook preInstall

    mkdir -p $out/share/losslesscut
    cp -r dist/linux-*unpacked/. $out/share/losslesscut/

    # the nixpkgs Electron wrapper sets up GTK, GIO and the sandbox, so use it, but run our (packed) Electron
    mkdir -p $out/bin
    sed 's|^exec ".*/electron"|exec "'"$out"'/share/losslesscut/losslesscut"|' ${electron}/bin/electron > $out/bin/losslesscut
    chmod +x $out/bin/losslesscut
    grep -q "$out/share/losslesscut/losslesscut" $out/bin/losslesscut

    install -Dm644 no.mifi.losslesscut.desktop $out/share/applications/no.mifi.losslesscut.desktop
    substituteInPlace $out/share/applications/no.mifi.losslesscut.desktop --replace-fail 'Exec=/app/bin/run.sh' 'Exec=losslesscut %F'
    install -Dm644 src/renderer/src/icon.svg $out/share/icons/hicolor/scalable/apps/no.mifi.losslesscut.svg
    install -Dm644 no.mifi.losslesscut.appdata.xml $out/share/metainfo/no.mifi.losslesscut.appdata.xml

    runHook postInstall
  '';

  meta = {
    description = "Swiss army knife of lossless video/audio editing";
    homepage = "https://github.com/mifi/lossless-cut";
    license = lib.licenses.gpl2Only;
    mainProgram = "losslesscut";
    platforms = [ "x86_64-linux" "aarch64-linux" ];
  };
})

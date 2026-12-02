{
  description = "LosslessCut package and development environment";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs =
    { nixpkgs, ... }:
    let
      systems = [
        "x86_64-linux"
        "aarch64-linux"
        "x86_64-darwin"
        "aarch64-darwin"
      ];
      forAllSystems = f: nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
      linuxSystems = builtins.filter (nixpkgs.lib.hasSuffix "-linux") systems;
    in
    {
      # The app, see nix/package.nix. Linux only: on macOS, use the official builds.
      packages = nixpkgs.lib.genAttrs linuxSystems (
        system:
        let
          pkgs = nixpkgs.legacyPackages.${system};
        in
        rec {
          # Keep electron and ffmpeg in sync with the devShell below
          losslesscut = pkgs.callPackage ./nix/package.nix {
            electron = pkgs.electron_45;
            ffmpeg = pkgs.ffmpeg_9-full;
          };
          default = losslesscut;
        }
      );

      devShells = forAllSystems (
        pkgs:
        let
          inherit (pkgs) lib stdenv;
          # Keep in sync with the major version of `electron` in package.json
          electron = pkgs.electron_45;
          # Keep in sync with the release branch in script/downloadFfmpeg.ts
          ffmpeg = pkgs.ffmpeg_9-full;
          platform = if stdenv.hostPlatform.isDarwin then "darwin" else "linux";
          arch = if stdenv.hostPlatform.isAarch64 then "arm64" else "x64";
          # In dev, the app runs ffmpeg/<platform>-<arch>/lib/ffmpeg on Linux (no lib/ on macOS), see src/main/ffmpeg.ts
          ffDir = "ffmpeg/${platform}-${arch}" + lib.optionalString stdenv.hostPlatform.isLinux "/lib";
        in
        {
          default = pkgs.mkShell {
            packages = [
              pkgs.nodejs_22 # same as CI
              pkgs.yarn-berry # delegates to the yarnPath in .yarnrc.yml
              pkgs.git
              ffmpeg
            ]
            ++ lib.optionals stdenv.hostPlatform.isLinux [
              # for script/featureMedia.ts
              pkgs.xvfb-run
              pkgs.xdotool
            ];

            shellHook = ''
              ${lib.optionalString stdenv.hostPlatform.isLinux ''
                # The Electron binary from npm doesn't run on NixOS, use the one from nixpkgs instead
                export ELECTRON_SKIP_BINARY_DOWNLOAD=1
                export ELECTRON_OVERRIDE_DIST_PATH=${electron}/bin
                export ELECTRON_EXEC_PATH=${electron}/bin/electron
              ''}
              # Link the Nix ffmpeg/ffprobe where the app looks for them in dev, unless already downloaded.
              # Only when the shell is started inside the repo, and not in some other directory (`nix develop /path/to/repo`)
              root=$(git rev-parse --show-toplevel 2>/dev/null || true)
              if [ -n "$root" ] && [ -f "$root/script/downloadFfmpeg.ts" ] && [ ! -e "$root/${ffDir}/ffmpeg" ]; then
                mkdir -p "$root/${ffDir}"
                ln -sfn ${lib.getExe' ffmpeg "ffmpeg"} "$root/${ffDir}/ffmpeg"
                ln -sfn ${lib.getExe' ffmpeg "ffprobe"} "$root/${ffDir}/ffprobe"
              fi
              unset root
            '';
          };
        }
      );
    };
}

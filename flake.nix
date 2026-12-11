{
  description = "FormForth development shell";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";
    flake-parts.url = "github:hercules-ci/flake-parts";
    git-hooks = {
      url = "github:cachix/git-hooks.nix";
      inputs.nixpkgs.follows = "nixpkgs";
    };
    treefmt-nix = {
      url = "github:numtide/treefmt-nix";
      inputs.nixpkgs.follows = "nixpkgs";
    };
    markdown-formatter = {
      url = "github:i9wa4/markdown-formatter";
      inputs = {
        nixpkgs.follows = "nixpkgs";
        flake-parts.follows = "flake-parts";
        git-hooks.follows = "git-hooks";
        treefmt-nix.follows = "treefmt-nix";
      };
    };
  };

  outputs =
    inputs@{ flake-parts, ... }:
    flake-parts.lib.mkFlake { inherit inputs; } {
      systems = [
        "aarch64-darwin"
        "x86_64-linux"
        "aarch64-linux"
      ];

      imports = [
        inputs.git-hooks.flakeModule
        inputs.treefmt-nix.flakeModule
      ];

      perSystem =
        {
          config,
          system,
          pkgs,
          ...
        }:
        let
          ghWorkflowFiles = "^\\.github/workflows/.*\\.(yml|yaml)$";
          markdownFormatterHook = pkgs.writeShellScript "markdown-formatter-pre-commit" ''
            mdfmt="${inputs.markdown-formatter.packages.${system}.default}/bin/mdfmt"

            # nix flake check runs in a sandbox: check there, and fix locally.
            if [ -n "$NIX_BUILD_TOP" ]; then
              status=0
              for file in "$@"; do
                "$mdfmt" "$file" | cmp -s - "$file" || {
                  echo "mdfmt would change: $file" >&2
                  status=1
                }
              done
              exit "$status"
            fi

            exec "$mdfmt" --write "$@"
          '';
          rumdlConfig = pkgs.writeText "rumdl.toml" ''
            [global]
            disable = ["MD013", "MD024", "MD033", "MD036", "MD046", "MD051", "MD077", "MD078"]
          '';
        in
        {
          # nix develop
          devShells = {
            default = pkgs.mkShellNoCC {
              packages = [
                pkgs.cf
                pkgs.nodejs_22
                pkgs.pnpm
                pkgs.rumdl
              ];
              shellHook = ''
                ${config.pre-commit.installationScript}
                # Use the shared hooks directory from both root and linked worktrees.
                # The hooks point at the config in the main checkout by absolute path,
                # so they also run in linked worktrees, which have no config file.
                # They are installed again when the hook file is missing.
                (
                  git="${config.pre-commit.settings.gitPackage}/bin/git"
                  if "$git" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
                    if dir=$("$git" rev-parse --path-format=absolute --git-common-dir 2>/dev/null); then
                      case "$dir" in
                        /*)
                          root=$(dirname "$dir")
                          config="$root/.pre-commit-config.yaml"
                          if [ -e "$config" ]; then
                            if [ ! -x "$dir/hooks/pre-commit" ]; then
                              "$git" config --local --unset-all core.hooksPath || true
                              (cd "$root" && ${config.pre-commit.settings.package}/bin/pre-commit install --overwrite -t pre-commit -t pre-push)
                            fi
                            for hook in "$dir/hooks/pre-commit" "$dir/hooks/pre-push"; do
                              if [ -f "$hook" ] && grep -qF -- "--config=.pre-commit-config.yaml" "$hook"; then
                                content=$(cat "$hook")
                                printf '%s\n' "''${content/--config=.pre-commit-config.yaml/--config=$config}" > "$hook"
                              fi
                            done
                          fi
                          "$git" config --local core.hooksPath "$dir/hooks"
                          ;;
                        *) echo "warning: Git hooks directory is not absolute; core.hooksPath unchanged" >&2 ;;
                      esac
                    else
                      echo "warning: cannot find Git hooks directory; core.hooksPath unchanged" >&2
                    fi
                  fi
                )
              '';
            };
            ci = pkgs.mkShellNoCC {
              packages = [
                pkgs.gitleaks
              ];
            };
          };

          # nix fmt
          treefmt = {
            projectRootFile = "flake.nix";
            programs = {
              # Nix
              nixfmt.enable = true;
              # Shell
              shfmt = {
                enable = true;
                indent_size = 2;
              };
            };
            settings = {
              formatter = {
                # Markdown
                rumdl = {
                  command = "${pkgs.rumdl}/bin/rumdl";
                  options = [
                    "fmt"
                    "--config"
                    "${rumdlConfig}"
                  ];
                  includes = [ "*.md" ];
                };
                # JSON
                jq = {
                  command = "${pkgs.jq}/bin/jq";
                  options = [ "." ];
                  includes = [ "*.json" ];
                };
              };
              global.excludes = [
                ".direnv"
                ".git"
                "*.lock"
                "zenn/*"
                "apps/daikimawatari/src/content/*/slides/*"
              ];
            };
          };

          # nix flake check (pre-commit hooks)
          pre-commit = {
            check.enable = true;
            # Zenn articles, Slidev decks and font data keep their own formatting.
            settings = {
              excludes = [
                "^zenn/"
                "/slides/.*\\.md$"
                "^apps/daikimawatari/src/assets/fonts/"
              ];
              hooks = {
                # === General file checks ===
                end-of-file-fixer.enable = true;
                trim-trailing-whitespace.enable = true;
                check-added-large-files.enable = true;
                detect-private-keys.enable = true;
                check-merge-conflicts.enable = true;
                check-json.enable = true;
                check-yaml.enable = true;

                # === Secrets detection ===
                gitleaks = {
                  enable = true;
                  pass_filenames = false;
                };

                # === GitHub Actions linters ===
                actionlint.enable = true;

                ghalint = {
                  enable = true;
                  entry = "${pkgs.ghalint}/bin/ghalint run";
                  files = ghWorkflowFiles;
                };

                pinact = {
                  enable = true;
                  entry = "${pkgs.pinact}/bin/pinact run";
                  files = ghWorkflowFiles;
                };

                zizmor = {
                  enable = true;
                  entry = "${pkgs.zizmor}/bin/zizmor";
                  files = ghWorkflowFiles;
                };

                # === Nix linter ===
                statix = {
                  enable = true;
                  entry = "${pkgs.bash}/bin/bash -c '${pkgs.statix}/bin/statix check flake.nix'";
                  pass_filenames = false;
                };

                # === Markdown linter ===
                rumdl-check = {
                  enable = true;
                  entry = "${pkgs.rumdl}/bin/rumdl check --config ${rumdlConfig}";
                  files = "\\.md$";
                };

                markdown-formatter = {
                  enable = true;
                  entry = "${markdownFormatterHook}";
                  files = "\\.md$";
                };

                # === Shell ===
                shellcheck.enable = true;

                # === Unified formatter ===
                # Skip in sandbox (treefmt-nix already runs treefmt-check separately)
                treefmt = {
                  enable = true;
                  entry = "${pkgs.bash}/bin/bash -c 'test -n \"$NIX_BUILD_TOP\" || ${pkgs.nix}/bin/nix fmt'";
                  pass_filenames = false;
                  always_run = true;
                };
              };
            };
          };
        };
    };
}

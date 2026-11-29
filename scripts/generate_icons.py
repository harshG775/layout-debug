#!/usr/bin/env python3
"""
Generate Chrome/Brave extension PNG icons from an SVG source.

Default input:
  scripts/icon.svg

Default output:
  src/assets/images/icon-{size}.png
"""

from __future__ import annotations

import argparse
from pathlib import Path
import sys


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Generate extension icons (16,32,48,128) from an SVG file."
    )
    parser.add_argument(
        "--input",
        default="scripts/icon.svg",
        help="Path to source SVG.",
    )
    parser.add_argument(
        "--output-dir",
        default="src/assets/images",
        help="Directory where PNG files are written.",
    )
    parser.add_argument(
        "--name-prefix",
        default="icon",
        help="Output file prefix. Example: <prefix>-16.png",
    )
    parser.add_argument(
        "--sizes",
        default="16,32,48,128",
        help="Comma-separated list of icon sizes.",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()

    input_svg = Path(args.input)
    output_dir = Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    if not input_svg.exists():
        print(f"[error] SVG not found: {input_svg}")
        return 1

    renderer = None
    render_error = None

    try:
        import resvg_py

        def renderer(svg_data: bytes, size: int, output_file: Path) -> None:
            png_bytes = resvg_py.svg_to_bytes(
                svg_string=svg_data.decode("utf-8"),
                width=size,
                height=size,
            )
            output_file.write_bytes(png_bytes)

    except Exception as err:
        render_error = err
        try:
            import cairosvg

            def renderer(svg_data: bytes, size: int, output_file: Path) -> None:
                cairosvg.svg2png(
                    bytestring=svg_data,
                    write_to=str(output_file),
                    output_width=size,
                    output_height=size,
                )

        except Exception as cairo_err:
            print("[error] No SVG renderer available.")
            print(
                "Install one of:\n"
                "  pip install resvg-py\n"
                "  pip install cairosvg  (requires Cairo native library)"
            )
            print(f"[debug] resvg failure: {render_error}")
            print(f"[debug] cairosvg failure: {cairo_err}")
            return 1

    try:
        sizes = [int(s.strip()) for s in args.sizes.split(",") if s.strip()]
        if not sizes:
            raise ValueError("No sizes provided.")
    except ValueError as err:
        print(f"[error] Invalid --sizes value: {args.sizes} ({err})")
        return 1

    svg_bytes = input_svg.read_bytes()
    for size in sizes:
        output_file = output_dir / f"{args.name_prefix}-{size}.png"
        renderer(svg_bytes, size, output_file)
        print(f"[ok] {output_file}")

    return 0


if __name__ == "__main__":
    sys.exit(main())

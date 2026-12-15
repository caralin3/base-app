// Exports NextRound's icon, splash and notification PNGs from assets/brand/mark.svg.
// macOS 14+ only (NSImage renders SVG natively). Run from apps/next-round:
//   swift scripts/export-brand-assets.swift
import AppKit

let indigo = "#4F46E5"
let indigoLight = "#A5B4FC"
let white = "#FFFFFF"

let markSource = try String(contentsOfFile: "assets/brand/mark.svg", encoding: .utf8)

func color(_ hex: String) -> NSColor {
  let value = Int(hex.dropFirst(), radix: 16)!
  return NSColor(
    srgbRed: CGFloat((value >> 16) & 0xFF) / 255,
    green: CGFloat((value >> 8) & 0xFF) / 255,
    blue: CGFloat(value & 0xFF) / 255,
    alpha: 1)
}

/// Renders the mark in `markColor`, centered at `markScale` of the canvas, over an optional
/// background. `tile` adds a centered rounded square (`scale` of the canvas) behind the mark.
func export(
  _ name: String, size: Int, markColor: String, markScale: CGFloat, background: String? = nil,
  tile: (color: String, scale: CGFloat)? = nil
) throws {
  let svg = markSource.replacingOccurrences(of: indigo, with: markColor)
  guard let mark = NSImage(data: Data(svg.utf8)) else { fatalError("Could not load mark.svg") }

  // Opaque assets get no alpha channel at all (App Store icons must not have one).
  let opaque = background != nil
  let alphaInfo: CGImageAlphaInfo = opaque ? .noneSkipLast : .premultipliedLast
  guard let context = CGContext(
    data: nil, width: size, height: size, bitsPerComponent: 8, bytesPerRow: 0,
    space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: alphaInfo.rawValue)
  else { fatalError("Could not create a \(size)px bitmap") }

  // A new bitmap starts fully transparent, so only an opaque background needs drawing.
  if let background {
    context.setFillColor(color(background).cgColor)
    context.fill(CGRect(x: 0, y: 0, width: size, height: size))
  }
  if let tile {
    let side = CGFloat(size) * tile.scale
    let origin = (CGFloat(size) - side) / 2
    let rect = CGRect(x: origin, y: origin, width: side, height: side)
    context.addPath(CGPath(roundedRect: rect, cornerWidth: side * 0.24, cornerHeight: side * 0.24, transform: nil))
    context.setFillColor(color(tile.color).cgColor)
    context.fillPath()
  }
  if markScale > 0 {
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(cgContext: context, flipped: false)
    NSGraphicsContext.current?.imageInterpolation = .high
    let side = CGFloat(size) * markScale
    let origin = (CGFloat(size) - side) / 2
    mark.draw(in: NSRect(x: origin, y: origin, width: side, height: side))
    NSGraphicsContext.restoreGraphicsState()
  }

  let rep = NSBitmapImageRep(cgImage: context.makeImage()!)
  let png = rep.representation(using: .png, properties: [:])!
  try png.write(to: URL(fileURLWithPath: "assets/images/\(name)"))
  print("wrote assets/images/\(name) (\(size)x\(size))")
}

// iOS / store icon: full bleed, no alpha (iOS rounds the corners itself).
try export("icon.png", size: 1024, markColor: white, markScale: 0.62, background: indigo)
try export("favicon.png", size: 48, markColor: white, markScale: 0.62, background: indigo)
// Android adaptive icon: only the central ~2/3 shows, so keep the mark small enough to sit
// at the same visual size as the iOS icon once the launcher masks it.
try export("android-icon-foreground.png", size: 1024, markColor: white, markScale: 0.42)
try export("android-icon-monochrome.png", size: 1024, markColor: white, markScale: 0.42)
try export("android-icon-background.png", size: 1024, markColor: indigo, markScale: 0, background: indigo)
// Splash: Android 12+ masks the splash icon to a circle, so leave some padding.
try export("splash-icon.png", size: 1024, markColor: indigo, markScale: 1.0)
try export("splash-icon-dark.png", size: 1024, markColor: indigoLight, markScale: 1.0)
// Android notification small icon: white silhouette on transparent, filling the canvas.
// The mark only covers the middle half of its viewBox, so scale past 1 (the empty margin is cropped).
try export("notification-icon.png", size: 96, markColor: white, markScale: 1.8)
// Header logo before the "NextRound" title: a mini app-icon tile in the title's light/dark color.
// The Header's brand slot crops the image to 60x40, so the tile only fills half the canvas.
let background = "#0B1020"
try export("header-logo.png", size: 240, markColor: white, markScale: 0.4, tile: (indigo, 0.5))
try export("header-logo-dark.png", size: 240, markColor: background, markScale: 0.4, tile: (indigoLight, 0.5))

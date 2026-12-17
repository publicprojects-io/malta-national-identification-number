// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "malta-national-identification-number-with-swift",
    platforms: [.macOS(.v10_15), .iOS(.v13), .tvOS(.v13), .watchOS(.v6)],
    products: [
        .library(name: "PublicProjectsMaltaNationalIdentificationNumber", targets: ["PublicProjectsMaltaNationalIdentificationNumber"]),
    ],
    targets: [
        .target(name: "PublicProjectsMaltaNationalIdentificationNumber", path: "implementations/swift/Sources/PublicProjectsMaltaNationalIdentificationNumber"),
        .testTarget(name: "PublicProjectsMaltaNationalIdentificationNumberTests", dependencies: ["PublicProjectsMaltaNationalIdentificationNumber"], path: "implementations/swift/Tests/PublicProjectsMaltaNationalIdentificationNumberTests"),
    ]
)

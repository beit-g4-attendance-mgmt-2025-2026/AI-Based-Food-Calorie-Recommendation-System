import Foundation
import Vision

guard CommandLine.arguments.count == 2 else {
    FileHandle.standardError.write(Data("Usage: lean-vision-ocr IMAGE\n".utf8))
    exit(2)
}

do {
    let image = URL(fileURLWithPath: CommandLine.arguments[1])
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.usesLanguageCorrection = false
    try VNImageRequestHandler(url: image).perform([request])
    for observation in request.results ?? [] {
        if let line = observation.topCandidates(1).first?.string {
            print(line)
        }
    }
} catch {
    FileHandle.standardError.write(Data("OCR failed: \(error.localizedDescription)\n".utf8))
    exit(1)
}

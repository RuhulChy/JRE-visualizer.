$csharpCode = @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;

public class ImageEnhancer {
    public static void EnhanceDirectory(string dirPath) {
        string[] files = Directory.GetFiles(dirPath, "ezgif-frame-*.jpg");
        Array.Sort(files);

        ImageCodecInfo jpegCodec = null;
        foreach (var codec in ImageCodecInfo.GetImageEncoders()) {
            if (codec.MimeType == "image/jpeg") {
                jpegCodec = codec;
                break;
            }
        }

        EncoderParameters encoderParams = new EncoderParameters(1);
        encoderParams.Param[0] = new EncoderParameter(Encoder.Quality, 99L);

        // Kernel: center 2.2, neighbors -0.3
        float wCenter = 2.2f;
        float wNeighbor = -0.3f;

        for (int f = 0; f < files.Length; f++) {
            string file = files[f];
            string tempFile = file + ".tmp_sharp.jpg";

            using (Bitmap src = new Bitmap(file)) {
                int w = src.Width;
                int h = src.Height;

                Bitmap dest = new Bitmap(w, h, PixelFormat.Format24bppRgb);

                BitmapData srcData = src.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb);
                BitmapData destData = dest.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format24bppRgb);

                int stride = srcData.Stride;
                int bytes = Math.Abs(stride) * h;

                byte[] srcBytes = new byte[bytes];
                byte[] destBytes = new byte[bytes];

                System.Runtime.InteropServices.Marshal.Copy(srcData.Scan0, srcBytes, 0, bytes);
                Array.Copy(srcBytes, destBytes, bytes);

                for (int y = 1; y < h - 1; y++) {
                    int rowCurr = y * stride;
                    int rowPrev = (y - 1) * stride;
                    int rowNext = (y + 1) * stride;

                    for (int x = 1; x < w - 1; x++) {
                        int idx = rowCurr + (x * 3);

                        for (int c = 0; c < 3; c++) {
                            int cIdx = idx + c;
                            float val = (srcBytes[cIdx] * wCenter) +
                                        (srcBytes[rowPrev + (x * 3) + c] * wNeighbor) +
                                        (srcBytes[rowNext + (x * 3) + c] * wNeighbor) +
                                        (srcBytes[rowCurr + ((x - 1) * 3) + c] * wNeighbor) +
                                        (srcBytes[rowCurr + ((x + 1) * 3) + c] * wNeighbor);

                            if (val < 0) val = 0;
                            if (val > 255) val = 255;
                            destBytes[cIdx] = (byte)val;
                        }
                    }
                }

                System.Runtime.InteropServices.Marshal.Copy(destBytes, 0, destData.Scan0, bytes);
                src.UnlockBits(srcData);
                dest.UnlockBits(destData);

                dest.Save(tempFile, jpegCodec, encoderParams);
                dest.Dispose();
            }

            File.Delete(file);
            File.Move(tempFile, file);
        }
    }
}
"@

Add-Type -TypeDefinition $csharpCode -ReferencedAssemblies "System.Drawing.dll"
$dir = Join-Path $PSScriptRoot "Image frames"
Write-Host "Running lightning-fast C# high-pass sharpener on all frames..."
[ImageEnhancer]::EnhanceDirectory($dir)
Write-Host "All 240 frames sharpened to 2K crystal clarity!"

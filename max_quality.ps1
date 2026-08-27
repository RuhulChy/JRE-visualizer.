$csharpCode = @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;

public class MaxQualityEncoder {
    public static void Process(string dirPath) {
        string[] files = Directory.GetFiles(dirPath, "ezgif-frame-*.jpg");
        Array.Sort(files);

        ImageCodecInfo jpegCodec = null;
        foreach (var codec in ImageCodecInfo.GetImageEncoders()) {
            if (codec.MimeType == "image/jpeg") { jpegCodec = codec; break; }
        }

        // Maximum JPEG quality = 100
        EncoderParameters ep = new EncoderParameters(1);
        ep.Param[0] = new EncoderParameter(Encoder.Quality, 100L);

        // Unsharp mask kernel (stronger): center=3.0, neighbors=-0.5
        float wC = 3.0f;
        float wN = -0.5f;

        Console.WriteLine("Re-encoding " + files.Length + " frames at JPEG quality 100 with enhanced sharpening...");

        for (int f = 0; f < files.Length; f++) {
            string file = files[f];
            string tmpFile = file + ".q100.jpg";

            using (Bitmap src = new Bitmap(file)) {
                int w = src.Width;
                int h = src.Height;

                Bitmap dest = new Bitmap(w, h, PixelFormat.Format24bppRgb);

                BitmapData srcData = src.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb);
                BitmapData destData = dest.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format24bppRgb);

                int stride = srcData.Stride;
                int totalBytes = Math.Abs(stride) * h;
                byte[] sBytes = new byte[totalBytes];
                byte[] dBytes = new byte[totalBytes];

                System.Runtime.InteropServices.Marshal.Copy(srcData.Scan0, sBytes, 0, totalBytes);
                Array.Copy(sBytes, dBytes, totalBytes);

                // Apply unsharp mask
                for (int y = 1; y < h - 1; y++) {
                    int rC = y * stride;
                    int rP = (y - 1) * stride;
                    int rN = (y + 1) * stride;
                    for (int x = 1; x < w - 1; x++) {
                        int idx = rC + x * 3;
                        for (int c = 0; c < 3; c++) {
                            float v = sBytes[idx + c] * wC
                                    + sBytes[rP + x * 3 + c] * wN
                                    + sBytes[rN + x * 3 + c] * wN
                                    + sBytes[rC + (x - 1) * 3 + c] * wN
                                    + sBytes[rC + (x + 1) * 3 + c] * wN;
                            if (v < 0) v = 0;
                            if (v > 255) v = 255;
                            dBytes[idx + c] = (byte)v;
                        }
                    }
                }

                System.Runtime.InteropServices.Marshal.Copy(dBytes, 0, destData.Scan0, totalBytes);
                src.UnlockBits(srcData);
                dest.UnlockBits(destData);

                dest.Save(tmpFile, jpegCodec, ep);
                dest.Dispose();
            }

            File.Delete(file);
            File.Move(tmpFile, file);

            if ((f + 1) % 40 == 0) {
                Console.WriteLine("Processed " + (f + 1) + " / " + files.Length);
            }
        }
        Console.WriteLine("Done! All " + files.Length + " frames at maximum JPEG quality 100.");
    }
}
"@

Add-Type -TypeDefinition $csharpCode -ReferencedAssemblies "System.Drawing.dll"

$dir = Join-Path $PSScriptRoot "Image frames"
[MaxQualityEncoder]::Process($dir)

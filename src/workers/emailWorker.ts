import { transporter } from "../libs/mailer";
import { redisConnection } from "../libs/redis";
import { Worker } from "bullmq";

new Worker(
  "email-queue",
  async (job) => {
    if (job.name === "forgot-password") {
      try {
        const info = await transporter.sendMail({
          from: process.env.SMTP_USER,
          to: job.data.email,
          subject: "Reset Password OTP",
          html: `
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Reset Password OTP</title>
</head>

<body style="margin:0;padding:0;background-color:#f5f5f5;font-family:Arial,Helvetica,sans-serif;">

  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#f5f5f5;padding:40px 0;">
    <tr>
      <td align="center">

        <table role="presentation" cellpadding="0" cellspacing="0" width="600" style="background:#ffffff;border-radius:12px;overflow:hidden;">

          <!-- Header -->
          <tr>
            <td align="center" style="background:#2563eb;padding:30px;">
              <h1 style="margin:0;color:#ffffff;font-size:28px;">
                Reset Password
              </h1>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding:40px;">

              <h2 style="margin-top:0;color:#222;">
                Halo 👋
              </h2>

              <p style="color:#555;font-size:16px;line-height:1.8;">
                Kami menerima permintaan untuk melakukan reset password akun Anda.
              </p>

              <p style="color:#555;font-size:16px;line-height:1.8;">
                Gunakan kode OTP di bawah ini untuk melanjutkan proses reset password.
              </p>

              <!-- OTP -->
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:35px 0;">
                <tr>
                  <td align="center">
                    <div style="
                      display:inline-block;
                      background:#f3f7ff;
                      border:2px dashed #2563eb;
                      border-radius:10px;
                      padding:18px 40px;
                      font-size:34px;
                      font-weight:bold;
                      letter-spacing:12px;
                      color:#2563eb;
                    ">
                      ${job.data.otp}
                    </div>
                  </td>
                </tr>
              </table>

              <p style="color:#555;font-size:15px;">
                ⏰ Kode OTP ini hanya berlaku selama <strong>10 menit</strong>.
              </p>

              <p style="color:#555;font-size:15px;">
                Demi keamanan akun Anda, jangan pernah memberikan kode OTP ini kepada siapa pun, termasuk pihak yang mengaku dari tim kami.
              </p>

              <hr style="margin:35px 0;border:none;border-top:1px solid #eeeeee;">

              <p style="color:#888;font-size:14px;line-height:1.7;">
                Jika Anda tidak merasa melakukan permintaan reset password, Anda dapat mengabaikan email ini. Tidak ada perubahan yang akan dilakukan pada akun Anda.
              </p>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="background:#fafafa;padding:25px;">

              <p style="margin:0;font-size:14px;color:#666;">
                POS App
              </p>

              <p style="margin:8px 0 0;font-size:12px;color:#999;">
                Email ini dikirim secara otomatis, mohon untuk tidak membalas email ini.
              </p>

              <p style="margin-top:20px;font-size:12px;color:#999;">
                © ${new Date().getFullYear()} POS App. All Rights Reserved.
              </p>

            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`,
        });
      } catch (error) {
        console.error("Gagal kirim email:", error);
      }
    }
  },

  {
    connection: redisConnection as any,
  },
);

import aiosmtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.application import MIMEApplication
from typing import Optional
import markdown
from ..config import settings


class EmailService:
    def __init__(self):
        self.smtp_host = settings.MAIL_SERVER
        self.smtp_port = settings.MAIL_PORT
        self.username = settings.MAIL_USERNAME
        self.password = settings.MAIL_PASSWORD
        self.use_tls = settings.MAIL_STARTTLS
        self.use_ssl = settings.MAIL_SSL

    async def send_style_report(
        self,
        to_email: str,
        client_name: str,
        markdown_content: str,
        attachment_content: Optional[str] = None,
        attachment_filename: str = "个人风格诊断报告.md"
    ):
        msg = MIMEMultipart("alternative")
        msg["Subject"] = f"🌟 {client_name} - 您的个人风格诊断报告"
        msg["From"] = settings.MAIL_FROM
        msg["To"] = to_email

        html_content = self._markdown_to_html(markdown_content)

        text_part = MIMEText(markdown_content, "plain", "utf-8")
        html_part = MIMEText(html_content, "html", "utf-8")

        msg.attach(text_part)
        msg.attach(html_part)

        if attachment_content:
            attachment = MIMEApplication(attachment_content, _subtype="markdown")
            attachment.add_header(
                "Content-Disposition",
                "attachment",
                filename=attachment_filename
            )
            msg.attach(attachment)

        await aiosmtplib.send(
            msg,
            hostname=self.smtp_host,
            port=self.smtp_port,
            username=self.username,
            password=self.password,
            use_tls=self.use_tls,
            start_tls=self.use_tls,
            validate_certs=False
        )

    def _markdown_to_html(self, md_content: str) -> str:
        html_template = """
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                body {{
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    line-height: 1.6;
                    color: #333;
                    max-width: 800px;
                    margin: 0 auto;
                    padding: 20px;
                }}
                h1 {{ color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px; }}
                h2 {{ color: #34495e; margin-top: 30px; }}
                h3 {{ color: #7f8c8d; }}
                table {{ border-collapse: collapse; width: 100%; margin: 15px 0; }}
                th, td {{ border: 1px solid #ddd; padding: 12px; text-align: left; }}
                th {{ background-color: #f8f9fa; }}
                .emoji {{ font-size: 1.2em; }}
            </style>
        </head>
        <body>
            {content}
        </body>
        </html>
        """

        md = markdown.Markdown(extensions=['tables', 'fenced_code'])
        html_body = md.convert(md_content)

        return html_template.format(content=html_body)


email_service = EmailService()

import httpx
from sqlalchemy.ext.asyncio import AsyncSession
from app.config import settings
from app.models import AlertLog

SMS_TEMPLATES = {
    "batch_verified": {
        "mr": "कृषी व्हेरिफाय: बॅच {batch_id} प्रमाणित आहे. बिल आणि १०० ग्रॅम नमुना जपून ठेवा.",
        "hi": "कृषि वेरिफाई: बैच {batch_id} प्रमाणित है। बिल और 100 ग्राम नमूना संभाल कर रखें।",
        "en": "Krishi Verify: Batch {batch_id} is Authentic. Keep bill, bag tag & 100g sample safe.",
    },
    "day5_reminder": {
        "mr": "कृषी व्हेरिफाय: पेरणीनंतर ५ वा दिवस! बॅच {batch_id} साठी १००-बियाणे उगवण चाचणी करा.",
        "hi": "कृषि वेरिफाई: बुवाई का 5वां दिन! बैच {batch_id} के लिए 100-बीज अंकुरण जांच करें।",
        "en": "Krishi Verify: Day 5 after sowing! Run your 100-seed germination test for batch {batch_id}.",
    },
    "complaint_update": {
        "mr": "कृषी व्हेरिफाय: तक्रार {batch_id} जिल्हा कृषी अधिकारी, बुलढाणा यांच्याकडे पाठवली आहे.",
        "hi": "कृषि वेरिफाई: शिकायत {batch_id} जिला कृषि अधिकारी, बुलढाणा को भेज दी गई है।",
        "en": "Krishi Verify: Complaint for {batch_id} routed to District Agriculture Officer, Buldhana.",
    },
}


async def dispatch_alert(
    db: AsyncSession,
    batch_id: str,
    channel: str,
    recipient_role: str,
    recipient_phone: str,
    message: str,
) -> AlertLog:
    status = "sent_mock"

    if not settings.alert_mock_mode and settings.twilio_account_sid and settings.twilio_auth_token:
        twilio_url = f"https://api.twilio.com/2010-04-01/Accounts/{settings.twilio_account_sid}/Messages.json"
        from_num = settings.whatsapp_from_number if channel == "WhatsApp" else settings.twilio_sms_from
        to_num = f"whatsapp:{recipient_phone}" if channel == "WhatsApp" and not recipient_phone.startswith("whatsapp:") else recipient_phone
        try:
            async with httpx.AsyncClient(timeout=6.0) as client:
                resp = await client.post(
                    twilio_url,
                    auth=(settings.twilio_account_sid, settings.twilio_auth_token),
                    data={"From": from_num, "To": to_num, "Body": message},
                )
                status = "delivered" if resp.status_code in (200, 201) else f"failed_{resp.status_code}"
        except Exception:
            status = "failed_network"

    log = AlertLog(
        batch_id=batch_id,
        channel=channel,
        recipient_role=recipient_role,
        recipient_phone=recipient_phone,
        message=message,
        status=status,
    )
    db.add(log)
    await db.commit()
    await db.refresh(log)
    return log

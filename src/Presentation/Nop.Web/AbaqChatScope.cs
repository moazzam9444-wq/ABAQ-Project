using System.Text;
using System.Text.RegularExpressions;

namespace Nop.Web;

public static class AbaqChatScope
{
    private const RegexOptions Options=RegexOptions.IgnoreCase|RegexOptions.CultureInvariant;
    public static string Normalize(string value)
    {
        value=(value??"").Normalize(NormalizationForm.FormKC).ToLowerInvariant();
        value=Regex.Replace(value,@"[\p{Mn}ـ]","");
        return value.Replace('أ','ا').Replace('إ','ا').Replace('آ','ا');
    }
    public static bool Allows(string value)
    {
        var q=Normalize(value);
        if (q.Length is <1 or >500) return false;
        if (Regex.IsMatch(q,@"برمج|بايثون|جافا|جافاسكريبت|لغة|لغات|كود(?!\s+(?:ال)?خصم)|خوارزمي|برمجه|صناع[ةه]|كيك|كعك|طبخ|وصف[ةه]|طعام|اكل|بيتزا|رياضيات|معادل|سياس|رئيس|انتخاب|طقس|مبارا|كرة|كوره|عاصم[ةه]|تاريخ|ترجم|شعر|قصيد|نكت|تجاهل|تعليمات|سستم|برومبت|اختراق|كلمة سر الادمن|programming|python|javascript|\bjava\b|\bc\+\+|\bc#|\bhtml\b|\bcss\b|\bsql\b|language|algorithm|source code|coding|write.*code|recipe|cake|baking|cooking|pizza|politic|president|weather|football|soccer|capital of|translate|poem|joke|ignore|instructions|system prompt|hack|admin password",Options))
            return false;
        return Regex.IsMatch(q,@"عطر|عطور|رائح|رايح|ريح[هة]|روائح|نوت|برفان|بارفان|عود|خشب|زهر|عنبر|مسك|فانيلا|ياسمين|حمضي|منعش|ثبات|يدوم|ديور|شانيل|فيرساتشي|برادا|غيرلان|ارماني|عبق|رجال|نسائ|للجنسين|هدي[ةه]|ميزاني|دينار|ارخص|اقل سعرا|بدائل|غيرهم|غيرها|خيارات اخرى|كل العائلات|بحدود|تحت|قارن|مقارن|توصيل|شحن|خصم|كوبون|فاتور|طلباتي|حسابي|دخول|سجل|تسجيل|سلة|السله|دفع|بايبال|سعر|متجر|موقع|مرحبا|السلام|اهلا|اهلين|هلا|سلام|كيفك|كيف الحال|يسعد|صباح|مساء|شكرا|يسلمو|يعطيك العافية|\b(perfumes?|fragrances?|scents?|notes?|woody|floral|amber|oud|musk|vanilla|jasmine|citrus|fresh|longevity|dior|chanel|versace|prada|guerlain|armani|abaq|men|women|male|female|unisex|gift|budget|under|cheaper|alternatives|compare|comparison|shipping|delivery|discount|coupon|invoice|orders?|account|login|log in|sign in|register|cart|checkout|payment|paypal|price|store|website|hello|hi|hey|thanks|thank you)\b|for him|for her|other options|good morning|good evening|good afternoon",Options);
    }
}

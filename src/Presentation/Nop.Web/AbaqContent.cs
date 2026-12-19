using System.Text.Json;
using Nop.Services.Configuration;
using Nop.Services.Media;

namespace Nop.Web;

public sealed class AbaqContent(ISettingService settings, IPictureService pictures, IWebHostEnvironment host)
{
    public static readonly Dictionary<string,string> Images = new()
    {
        ["noir"]="الغلاف الرئيسي", ["ruby"]="مساعد اختيار العطر", ["amman"]="غلاف عن عبق",
        ["login"]="صورة الحكاية", ["cedar"]="تسجيل الدخول والتسجيل", ["notes"]="صور العائلات الأربع"
    };
    private static readonly Dictionary<string,AbaqDefaults.Field> Fields = AbaqDefaults.Fields.ToDictionary(f=>f.Key);
    private readonly Dictionary<string,Dictionary<string,string>> _groups = new();
    public async Task<Dictionary<string,string>> Read(string group)
    {
        if (!_groups.TryGetValue(group, out var values))
        {
            var json = await settings.GetSettingByKeyAsync("abaq.content."+group, "{}");
            values = JsonSerializer.Deserialize<Dictionary<string,string>>(json) ?? new();
            _groups[group] = values;
        }
        return values;
    }
    public async Task<string> Text(string key, bool ar)
    {
        var field = Fields[key];
        return (await Read(field.Group)).GetValueOrDefault(key+(ar?".ar":".en")) ?? (ar?field.Arabic:field.English);
    }
    public async Task<string> Phrases(bool ar)
    {
        var overrides = new Dictionary<string,string>();
        var values = await Read("Assistant");
        foreach (var f in Fields.Values.Where(f=>f.Group=="Assistant"))
            if (values.TryGetValue(f.Key+(ar?".ar":".en"),out var value)) overrides[f.English]=value;
        return JsonSerializer.Serialize(overrides);
    }
    public async Task<int> PictureId(string name) => int.TryParse((await Read("Media")).GetValueOrDefault(name),out var id)?id:0;
    public async Task<string> Image(string name)
    {
        var id=await PictureId(name);
        var url=id>0 ? await pictures.GetPictureUrlAsync(id,showDefaultPicture:false) : null;
        return string.IsNullOrEmpty(url)?"/Themes/Nafas/Content/images/abaq-"+name+".png":url;
    }
    public record Scent(string Gender,string Family,string[] Notes,string[] NotesAr);
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);
    private readonly Lazy<Dictionary<string,Scent>> Defaults = new(() =>
    {
        using var data=JsonDocument.Parse(File.ReadAllText(Path.Combine(host.ContentRootPath,"Themes/Nafas/Content/js/scent-details.json")));
        return data.RootElement.EnumerateArray().ToDictionary(x=>x.GetProperty("sku").GetString(),x=>x.Deserialize<Scent>(Json));
    });
    public async Task<Func<int,string,Scent>> Scents()
    {
        var edits=await Read("Scents");
        return (id,sku)=>edits.TryGetValue(id.ToString(),out var raw)?JsonSerializer.Deserialize<Scent>(raw):
            Defaults.Value.GetValueOrDefault(sku??"")??new Scent("unisex","",[],[]);
    }
}

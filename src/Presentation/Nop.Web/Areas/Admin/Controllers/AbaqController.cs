using Microsoft.AspNetCore.Mvc;
using Nop.Services.Configuration;
using Nop.Services.Media;
using Nop.Services.Security;
using Nop.Web.Framework.Mvc.Filters;
using System.Text.Json;

namespace Nop.Web.Areas.Admin.Controllers;

public class AbaqController(AbaqContent content, ISettingService settings, IPictureService pictures, Nop.Services.Catalog.IProductService products) : BaseAdminController
{
    [CheckPermission(StandardPermission.Configuration.MANAGE_SETTINGS)]
    [HttpGet]
    public IActionResult Index(string group="Home", string image="noir", int productId=0)
    {
        if (!AbaqContent.Images.ContainsKey(image) || (group!="Media" && group!="Scents" && !AbaqDefaults.Fields.Any(f=>f.Group==group))) return NotFound();
        ViewBag.ProductId=productId; ViewBag.Group=group;
        ViewBag.Image=image;
        return View();
    }

    [CheckPermission(StandardPermission.Configuration.MANAGE_SETTINGS)]
    [HttpPost]
    public async Task<IActionResult> Save(string group, string image, int pictureId, bool reset, int productId, string gender, string family, string notes, string notesAr)
    {
        var fields=AbaqDefaults.Fields.Where(f=>f.Group==group).ToArray();
        if (!AbaqContent.Images.ContainsKey(image) || (group!="Media" && group!="Scents" && fields.Length==0)) return BadRequest();
        var values=await content.Read(group);
        if (group=="Scents")
        {
            if (await products.GetProductByIdAsync(productId) is not {Deleted:false}) return BadRequest();
            if (reset) values.Remove(productId.ToString());
            else
            {
                if (gender is not ("male" or "female" or "unisex") || family is not (null or "woody-perfumes" or "floral-perfumes" or "fresh-perfumes" or "amber-perfumes")) return BadRequest();
                string[] Split(string text)=>(text??"").Split([',','،'],StringSplitOptions.TrimEntries|StringSplitOptions.RemoveEmptyEntries);
                var en=Split(notes);
                var ar=Split(notesAr);
                if (en.Length!=ar.Length) return BadRequest("Enter the same number of notes in both languages.");
                values[productId.ToString()]=JsonSerializer.Serialize(new AbaqContent.Scent(gender,family??"",en,ar));
            }
        }
        else if (group=="Media")
        {
            if (reset || pictureId==0) values.Remove(image);
            else if (await pictures.GetPictureByIdAsync(pictureId) is { } pic && pic.MimeType is "image/jpeg" or "image/webp" or "image/png")
                values[image]=pictureId.ToString();
            else return BadRequest("Use PNG, JPEG or WebP.");
        }
        else foreach (var field in fields)
        {
            foreach (var lang in new[]{".ar",".en"})
            {
                var key=field.Key+lang;
                if (!Request.Form.ContainsKey(key)) return BadRequest();
                var value=Request.Form[key].ToString().Trim();
                if (reset || value.Length==0 || value==(lang==".ar"?field.Arabic:field.English)) values.Remove(key);
                else values[key]=value;
            }
        }
        await settings.SetSettingAsync("abaq.content."+group,JsonSerializer.Serialize(values));
        TempData["AbaqSaved"]="تم حفظ التغييرات";
        return RedirectToAction(nameof(Index),new {group,image,productId});
    }
}

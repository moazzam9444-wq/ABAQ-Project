<p align="center">
  <img src="docs/images/abaq-banner.svg" alt="ABAQ — A fragrance that feels like you" width="100%">
</p>

<p align="center">
  <strong>عبق — عطرٌ يشبهك</strong><br>
  Discover perfumes with a little help from your own fragrance assistant.
</p>

<p align="center">
  <a href="#the-experience">The experience</a>
  &nbsp; · &nbsp;
  <a href="#your-fragrance-assistant">The assistant</a>
  &nbsp; · &nbsp;
  <a href="#a-look-inside">Gallery</a>
  &nbsp; · &nbsp;
  <a href="docs/SETUP.md">Run the project</a>
</p>

<br>

<table>
  <tr>
    <th align="center">60 fragrances</th>
    <th align="center">4 scent families</th>
    <th align="center">2 languages</th>
    <th align="center">Jordanian dinars</th>
  </tr>
  <tr>
    <td align="center">A collection to explore</td>
    <td align="center">A starting point for every taste</td>
    <td align="center">Arabic &amp; English</td>
    <td align="center">Clear prices in JOD</td>
  </tr>
</table>

## Meet ABAQ

Choosing a perfume online starts with imagining how it smells. ABAQ helps turn that feeling into a choice.

Explore fragrances for men, women and everyone in between. Start with a scent you enjoy, set a budget and compare your favourites before adding one to your basket.

Created as a student project in Jordan, ABAQ brings a burgundy and gold visual identity to the full shopping journey, from the first visit to the final invoice.

## The experience

<table>
<tr>
<td width="50%" valign="top">

### Discover your scent

Explore **woody, floral, fresh, and amber &amp; oriental** fragrances. Search the collection, browse by audience or narrow your choices by price.

</td>
<td width="50%" valign="top">

### Compare with confidence

See fragrance photos, prices and notes together. Compare suggestions inside the chat and find out what makes each option different.

</td>
</tr>
<tr>
<td valign="top">

### Enjoy a clear checkout

Add your favourites to the basket, apply a discount code and enter your delivery details. Review the total before placing your order.

</td>
<td valign="top">

### Keep everything together

Save favourites, manage addresses and find past orders in your account. View order details and download a PDF invoice.

</td>
</tr>
</table>

## Your fragrance assistant

Describe what you want in your own words. The assistant helps you find options from the ABAQ collection, with product cards shown directly in the conversation.

> “I’m looking for a woody perfume for men under 50 JOD.”

Continue with **“Show me alternatives”**, **“Something cheaper”** or **“Compare these.”** The assistant keeps your preferences during the conversation and can compare prices and fragrance notes in a table.

It also welcomes visitors and helps with store questions about delivery, discounts, checkout and invoices. Questions outside ABAQ and fragrances receive a friendly message explaining its focus.

The matching model runs locally through Ollama. Recommendations use the store catalog and available product information.

## A look inside

**The storefront**

![ABAQ storefront with its men's fragrance campaign, bilingual navigation and burgundy brand colours](docs/images/storefront.png)

<details>
<summary><strong>View the checkout experience</strong></summary>

<br>

![ABAQ checkout with payment options and order steps](docs/images/checkout.png)

</details>

## Made for the store owner, too

The dashboard brings everyday store management together.

- Manage products, photos, prices, stock and categories.
- Review customers, orders and discounts.
- Edit Arabic and English storefront text through **محتوى عبق — ABAQ Content**.
- Replace campaign images and update the home and About pages.
- Edit fragrance audience labels, comparison notes and assistant messages.

Content changes are saved in the store database. Layout, animations and application behaviour are maintained in the project files.

## Explore the project

| Start here | What you will find |
| --- | --- |
| [Setup guide](docs/SETUP.md) | Install and run ABAQ on another computer |
| [Project presentation](docs/NAFAS-presentation.html) | Download the HTML file and open it in a browser |
| [Catalog sources](store-data/SOURCES.md) | Fragrance data and image source notes |
| [Project requirements](docs/BRIEF-COMPLIANCE.md) | Features mapped to the project brief |

<details>
<summary><strong>A few technical details</strong></summary>

<br>

Built on **nopCommerce**, with a custom storefront, a local **Ollama** fragrance assistant and **PayPal Sandbox** test payments.

The setup guide covers Windows, Visual Studio, .NET, SQL Server, the demo catalog and local payment configuration.

</details>

---

**An educational shopping experience**

Product names refer to real fragrances. Prices, stock, delivery, orders and payments are for demonstration. PayPal runs in Sandbox with no real money.

The repository includes the application and default catalog. Local customer accounts, orders, content edits, database files and PayPal keys are not included. Brand names and product images identify their respective owners. See the [source notes](store-data/SOURCES.md) and [project license](LICENSE.md).

<p align="center">
  <strong>ABAQ | عبق</strong><br>
  A fragrance that feels like you.
</p>

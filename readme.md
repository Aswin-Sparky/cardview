<div align="center">
<h1>Cardview card name by SPARKY</h1>

<p>Get your card name dynamically 😎</p>

</div>

# Description

A few months ago, GitHub introduced a new feature called Magic README, which allows a README.md file to be displayed directly on your GitHub profile. This file can showcase your skills, portfolio, projects, and more.

Cardview is a serverless, dynamic name card generator built with SVG (Scalable Vector Graphics). It allows you to create and customize your own profile card and embed it directly into your Magic README.

Cardview is developed using TypeScript and powered by serverless functions hosted on Vercel. The project is fully deployed and live on the Vercel platform.

# How to use this?

It's simple, you can copy paste this markdown content, like this one:

```
![Aswin Sparky's card name](https://sparkycardview.vercel.app/api?name=[name]&description=[description]&image=[image_url])
```

There are several options you can use, and the options is:

| Options           | Description                                                          | Type           | Example                         | Query Params                |
| ----------------- | -------------------------------------------------------------------- | -------------- | ------------------------------- | --------------------------- |
| Name              | **Mandatory** Your name                                              | String         | Aswin Sparky                 | `?name=[value]`             |
| Description       | **Mandatory** Some text about you                                    | String         | I am a Web Devoleper                    | `?description=[value]`      |
| Image             | **Mandatory** An avatar image of you                                 | URL            | `https://example.com/image.jpg` | `?image=[value]`            |
| Background Color  | Background color for the card name                                   | Hex color code | `%23ffffff`                     | `?backgroundColor=[value]`  |
| Icon Color        | Colorize the icons in card name                                      | Hex color code | `%23e64a19`                     | `?iconColor=[value]`        |
| Font Color        | Font color for the card name                                         | Hex color code | `%23000000`                     | `?fontColor=[value]`        |
| Site              | If you have a site, you can fill this one                            | String         | `https://sparky.biz.id`   | `?site=[value]`             |
| Pattern           | You can use a pattern for the background. You can see the list below | String         | plus                            | `?pattern=[value]`          |
| Color Pattern     | Fill the color pattern                                               | Hex color code | `%231abc9c`                     | `?colorPattern=[value]`     |
| Opacity Pattern   | Opacity of the pattern background                                    | Float          | `0` - `1`                       | `?opacity=[value]`          |
| Instagram         | Your Instagram username                                              | String         | sparky.drip                  | `?instagram=[value]`        |
| Linkedin          | Your Linkedin username                                               | String         | a-s-w-i-n-s-p-a-r-k-y                 | `?linkedin=[value]`         |
| GitHub            | Your GitHub username                                                 | String         | A-S-W-I-N-S-P-A-R-K-Y                  | `?github=[value]`           |
| Twitter           | Your Twitter username                                                | String         | sparky_drip                 | `?twitter=[value]`          |
| Disable Animation | Disable animation transition                                         | Boolean        | `true`                          | `?disableAnimation=[value]` |

> NB: Remove the square bracket

Pattern in Cardview, i'm used the [Hero Pattern](https://github.com/lowmess/hero-patterns) package which is developed by [Lowmess](https://github.com/lowmess/), and here the list:

| Pattern          | Value            |
| ---------------- | ---------------- |
| Plus             | plus             |
| Topography       | topography       |
| Texture          | texture          |
| Hideout          | hideout          |
| FallingTriangles | fallingTriangles |
| I Like Food      | iLikeFood        |
| Four point stars | fourPointStars   |
| Brick wall       | brickWall        |
| Wiggle           | wiggle           |
| Bubbles          | bubbles          |
| Floating Cogs    | floatingCogs     |
| Leaf             | leaf             |
| Rain             | rain             |
| Polkadots        | polkadots        |
| Tic Tac Toe      | ticTacToe        |

# Example

This is example of using Cardview:

Markdown content:

```md
![Aswin Sparky's card name](https://sparkycardview.vercel.app/api?name=ASWIN%20SPARKY&description=ɪ+ᴍᴀᴋᴇ+ᴛʜɪɴɢs.+ɪ+ʙʀᴇᴀᴋ+ᴛʜɪɴɢs.+ɪ+ᴍᴀᴋᴇ+ᴛʜɪɴɢs+ᴛʜᴀᴛ+ʙʀᴇᴀᴋ+ᴛʜɪɴɢs&image=https://avatars.githubusercontent.com/u/113657908?v=4&backgroundColor=%23ecf0f1&instagram=sparky.drip&linkedin=a-s-w-i-n-s-p-a-r-k-y&github=A-S-W-I-N-S-P-A-R-K-Y&twitter=sparky_drip&pattern=leaf&colorPattern=%23eaeaea)
```

Result:

![Aswin Sparky's card name](https://sparkycardview.vercel.app/api?name=ASWIN%20SPARKY&description=ɪ+ᴍᴀᴋᴇ+ᴛʜɪɴɢs.+ɪ+ʙʀᴇᴀᴋ+ᴛʜɪɴɢs.+ɪ+ᴍᴀᴋᴇ+ᴛʜɪɴɢs+ᴛʜᴀᴛ+ʙʀᴇᴀᴋ+ᴛʜɪɴɢs&image=https://avatars.githubusercontent.com/u/113657908?v=4&backgroundColor=%23ecf0f1&instagram=sparky.drip&linkedin=a-s-w-i-n-s-p-a-r-k-y&github=A-S-W-I-N-S-P-A-R-K-Y&twitter=sparky_drip&pattern=leaf&colorPattern=%23eaeaea)


![forthebadge](https://forthebadge.com/images/badges/built-with-love.svg)
![forthebadge](https://forthebadge.com/images/badges/made-with-typescript.svg)

Powered by Typescript and vercel. Code licensed under Apache License.

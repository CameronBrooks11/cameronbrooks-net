# CameronBrooks(dot)net
[![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](https://raw.githubusercontent.com/StartBootstrap/startbootstrap-modern-business/master/LICENSE)
[![npm version](https://img.shields.io/npm/v/startbootstrap-modern-business.svg)](https://www.npmjs.com/package/startbootstrap-modern-business)

## Template

Uses [Modern Business](https://startbootstrap.com/template/modern-business/) 
- Multipurpose, full website template for [Bootstrap](https://getbootstrap.com/) 
- Created by [Start Bootstrap](https://startbootstrap.com/)
- Template includes 17 unique HTML pages and a working PHP contact form
- Start Bootstrap is based on the [Bootstrap](https://getbootstrap.com/) framework created by [Mark Otto](https://twitter.com/mdo) and [Jacob Thorton](https://twitter.com/fat).
- Copyright 2013-2023 Start Bootstrap LLC. Code released under the [MIT](https://github.com/StartBootstrap/startbootstrap-modern-business/blob/master/LICENSE) license.

### Advanced Usage

Clone the source files of the theme and navigate into the theme's root directory. Run `npm install` and then run `npm start` which will open up a preview of the template in your default browser, watch for changes to core template files, and live reload the browser when changes are saved. You can view the `package.json` file to see which scripts are included.

#### npm Scripts

* `npm run build` builds the project - this builds assets, HTML, JS, and CSS into `dist`
  * `npm run build:assets` copies the files in the `src/assets/` directory into `dist`
  * `npm run build:pug` compiles the Pug located in the `src/pug/` directory into `dist`
  * `npm run build:scripts` brings the `src/js/scripts.js` file into `dist`
  * `npm run build:scss` compiles the SCSS files located in the `src/scss/` directory into `dist`
* `npm run clean` deletes the `dist` directory to prepare for rebuilding the project
* `npm run start:debug` runs the project in debug mode
* `npm start` or `npm run start` runs the project, launches a live preview in your default browser, and watches for changes made to files in `src`

You must have npm installed in order to use this build environment.

### Contact Form

The contact form available with this theme is prebuilt to use [SB Forms](https://startbootstrap.com/solution/contact-forms).
SB Forms is a simple form solution for adding functional forms to your theme. Since this theme is prebuilt using our
SB Forms markup, all you need to do is sign up for [SB Forms on Start Bootstrap](https://startbootstrap.com/solution/contact-forms).

After signing up you will need to set the domain name your form will be used on, and you will then see your
access key. Copy this and paste it into the `data-sb-form-api-token='API_TOKEN'` data attribute in place of
`API_TOKEN`. That's it! Your forms will be up and running!

If you aren't using SB Forms, simply delete the custom data attributes from the form, and remove the link above the
closing `</body>` tag to SB Forms.

## Deployment

The site runs on a Vultr VPS behind Cloudflare. Apache serves `dist/` from a git
checkout of the `deploy` branch; **the server never runs a build**.

`main` holds source only (`dist/` is git-ignored). On every push to `main` the
`Deploy branch` workflow runs `npm ci && npm run build` and commits the result
under `dist/` to the `deploy` branch. Pull requests run `Build verify`,
which only checks that the site builds.

Deployment is a manual pull of that branch. Cloudflare proxies the domain and
does not carry SSH, so connect to the server's own IP (`vultr-cli instance
list` shows it):

```bash
ssh cam_admin@<server-ip>   # or root@
cd /var/www/html/cameronbrooks.net
sudo git pull --ff-only origin deploy
```

No restart is needed; Apache reads the files on each request.

The checkout must be on `deploy`, not `main`: pulling `main` deletes `dist/`
and takes the site down. To move a checkout that tracks another branch:

```bash
sudo git fetch origin
sudo git switch deploy
```

`dist/` stays a subdirectory on `deploy` so Apache's DocumentRoot keeps `.git`
outside the served tree.

### Server notes

- SSH is key-only; password authentication and root password login are disabled.
- **sshd keeps the first value it reads for each keyword.** The main
  `/etc/ssh/sshd_config` sets `PermitRootLogin prohibit-password` before its
  `Include` of `sshd_config.d/`, so a drop-in cannot change that keyword: edit
  the main file. Among drop-ins, file order decides: `00-hardening.conf` sets
  `PasswordAuthentication no` and wins over cloud-init's
  `50-cloud-init.conf`, which sets `yes`. Keep the hardening file sorted
  first. After any change, check the effective values:
  `sudo sshd -T | grep -i -E 'permitrootlogin|passwordauthentication'`.
- fail2ban guards sshd (`/etc/fail2ban/jail.local`): `maxretry 4` within
  `findtime 10m`, `bantime 1h`, doubling per repeat offence
  (`bantime.increment`, `bantime.factor 2`) up to `bantime.maxtime 1w`.
- Apache sends `ServerTokens Prod` and `ServerSignature Off`.
- ufw allows 22 and 80 from anywhere, but **443 only from Cloudflare's published
  ranges**, so the origin cannot be reached directly. Cloudflare adds ranges
  occasionally, and an edge outside the snapshot cannot reach the origin: the
  site then fails for some visitors only, which looks like flakiness. Compare
  against <https://www.cloudflare.com/ips-v4> and `ips-v6`, and add each new
  range with
  `sudo ufw allow from <range> to any port 443 proto tcp comment cloudflare`.
- **Port 80 must stay open to the world.** certbot renews over HTTP-01
  (`authenticator = apache`), so restricting 80 breaks renewal, and Let's
  Encrypt no longer emails before expiry: the failure shows up to 90 days later
  as a certificate warning. Closing 80 needs DNS-01 first
  (`certbot-dns-cloudflare` and a scoped API token). certbot is a snap, so a
  non-interactive SSH session needs the full path; after any firewall or vhost
  change, run `sudo /snap/bin/certbot renew --dry-run`.

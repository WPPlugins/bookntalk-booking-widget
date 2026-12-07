=== BooknTalk – Booking Widget ===
Contributors: bookntalk
Tags: booking, appointments, calendar, scheduling, booking widget
Requires at least: 6.3
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Let visitors book your BooknTalk sessions without leaving your site: an inline calendar, a floating button, or your own button that opens a popup.

== Description ==

BooknTalk is an online booking page for coaches, teachers, consultants and anyone who sells their time. This plugin puts your BooknTalk booking calendar on your WordPress site, so visitors pick a time and book (and pay, if the event is paid) without leaving your page.

You need a free BooknTalk account with at least one event. Sign up at [bookntalk.com](https://bookntalk.com/).

**Three ways to show it**

* **Inline calendar** in the page. A compact size fits sidebars from 280px wide.
* **Floating button** in the corner of every page that carries it. A click opens the calendar on top.
* **Popup button** placed wherever you want. A click opens the calendar on top. Without JavaScript it is still a plain link to your booking page.

**Two ways to add it**

* The **BooknTalk Booking** block in the block editor, with a live preview.
* The `[bookntalk]` shortcode for the classic editor, widgets and page builders.

**Shortcode examples**

* `[bookntalk event="intro-call"]` the calendar, inline.
* `[bookntalk event="intro-call" size="compact"]` smaller, for sidebars.
* `[bookntalk event="intro-call" type="floating" label="Book a call" color="#2c3930"]` a floating button.
* `[bookntalk event="intro-call" type="popup" label="Book a call"]` a button that opens a popup.
* `[bookntalk event="https://bookntalk.com/yourname/e/intro-call"]` a full event link works without any setup.
* Add `branding="off"` to leave out the small "Booking by BooknTalk" line under one widget.

Set your BooknTalk username once under **Settings › BooknTalk** and every widget only needs the event's short name.

The plugin is light: it adds no database tables, loads nothing on pages without a widget, and loads BooknTalk's script once per page however many widgets it carries.

== External services ==

This plugin connects to BooknTalk (https://bookntalk.com), the booking service that it embeds. Without it the plugin has nothing to show.

* **What is loaded:** on a page that carries a BooknTalk widget, the visitor's browser loads `https://bookntalk.com/content/widget.js` and then your event's booking calendar from `https://bookntalk.com/{your-username}/embed/{event}` inside a frame. In the block editor, the block's preview loads the same calendar.
* **What is sent, and when:** the browser request itself (the visitor's IP address, browser user agent and the address of the page) is sent when the page with a widget is viewed. Your username and the event's short name are part of the address. Nothing is sent from your WordPress server, and the plugin sends no data on pages without a widget.
* **When a visitor books:** the name, email address, chosen time and any answers to your event's questions are entered into the BooknTalk calendar and sent to BooknTalk, not to WordPress. Payment for a paid event is made on Stripe's checkout page, which BooknTalk opens.

BooknTalk [Terms of Service](https://bookntalk.com/terms) and [Privacy Policy](https://bookntalk.com/privacy).

== Installation ==

1. Install the plugin from **Plugins › Add New** and activate it.
2. Go to **Settings › BooknTalk** and enter your BooknTalk username (the part of your booking page address after bookntalk.com/). You can also paste your booking page link.
3. In the block editor, add the **BooknTalk Booking** block and type the event's short name. Elsewhere, use `[bookntalk event="your-event"]`.

== Frequently Asked Questions ==

= Do I need a BooknTalk account? =

Yes. The plugin shows your BooknTalk events; it does not take bookings on its own. Sign up at [bookntalk.com](https://bookntalk.com/).

= Where do I find an event's short name? =

It is the last part of the event's link. In `https://bookntalk.com/yourname/e/intro-call` it is `intro-call`. In BooknTalk, the Embed widget page also shows ready-made code for each event.

= Can I put more than one widget on a page? =

Yes. Each keeps its own event, size and button. The script loads once.

= Can I remove the "Booking by BooknTalk" line? =

Yes. Switch it off for every widget under Settings › BooknTalk, or for one widget in the block settings or with `branding="off"`.

= Does it work with page builders? =

Yes, wherever a shortcode works (Elementor, Divi, Beaver Builder, the classic Text widget and so on).

= Does it slow my site down? =

The script loads with `defer` in the footer, and only on pages that carry a widget.

== Screenshots ==

1. The inline booking calendar on a page, with the floating button in the corner.
2. The popup that opens from a button.
3. The compact calendar for sidebars.

== Changelog ==

= 1.0.0 =
* First release: inline, compact, floating and popup widgets, a block and a shortcode, and a site-wide default for the "Booking by BooknTalk" line.

== Upgrade Notice ==

= 1.0.0 =
First release.

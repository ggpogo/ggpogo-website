<?php if ( ! defined( 'ABSPATH' ) ) { exit; } ?>
<div class="gg-home gg-home3">
  <h1 class="gg-title">See you at the park</h1>

  <div class="gg-lead">
  <section class="gg-card gg-next" id="gg-next" aria-live="polite">
    <span class="gg-tape"></span>
    <div class="gg-next-top"><span class="gg-next-label"><i></i>Next meetup</span><span class="gg-count"></span></div>
    <h2 class="gg-next-name">Raid Hour</h2>
    <p><strong class="gg-next-when">Every Wednesday · 6:00 PM</strong><br><span class="gg-next-where">Garden Grove Park, 9301 Westminster Blvd</span></p>
    <div class="gg-actions">
      <a class="gg-act deep" href="https://www.google.com/maps/search/?api=1&amp;query=Garden+Grove+Park+9301+Westminster+Blvd">Directions</a>
      <a class="gg-act sun" href="<?php echo esc_url( home_url( '/events/' ) ); ?>">All events</a>
    </div>
  </section>

  <p class="gg-hello">new here? walk up and say hi.</p>
  <section class="gg-intro-block">
    <h2 class="gg-sub">Your Pokémon GO crew, wherever you're from</h2>
    <p>9,100+ trainers, weekly Raid Hours, monthly Community Days and every major event.</p>
  </section>
  <div class="gg-actions">
    <a class="gg-act discord" href="<?php echo esc_url( GGPOGO_DISCORD ); ?>">Join Discord</a>
    <a class="gg-act sun" href="<?php echo esc_url( GGPOGO_CAMPFIRE ); ?>">Campfire</a>
  </div>
  <section class="gg-card gg-after" id="gg-after" hidden>
    <span class="gg-after-label">After that</span>
    <h3></h3>
    <p></p>
  </section>
  </div>

  <!-- ---------- CADENCE GRID ---------- -->
  <section class="gg-band" style="padding-top:6px;padding-bottom:20px">
    <div style="display:flex;align-items:baseline;justify-content:space-between;margin:0 0 6px;flex-wrap:wrap;gap:8px">
      <h2 class="gg-fd" style="font-size:30px;color:var(--gg-navy);margin:0">How we show up</h2>
      <span style="font-family:'Fredoka';font-weight:500;font-size:14px;color:var(--gg-ink-mute)">our events, weekly to yearly</span>
    </div>
    <p class="gg-cav" style="font-size:20px;color:var(--gg-orange);margin:0 0 22px">here's roughly how it goes</p>

    <div class="gg-cadence">
      <!-- Weekly -->
      <div class="gg-papercard" style="transform:rotate(-0.6deg)">
        <div class="gg-tape" style="width:74px;top:-13px;left:30px;transform:rotate(5deg)"></div>
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
          <div class="gg-icon-sq" style="background:var(--gg-tint-blue)"><div class="gg-pball" style="width:20px;height:20px;color:var(--gg-blue)"></div></div>
          <span style="font-family:'Fredoka';font-weight:600;font-size:12px;color:var(--gg-blue);background:var(--gg-tint-blue);padding:3px 9px;border-radius:6px">EVERY WEEK</span>
        </div>
        <div class="gg-fd" style="font-size:21px;margin:0 0 5px;color:var(--gg-navy)">Raid Hour</div>
        <p style="margin:0;font-size:15px;color:var(--gg-ink-soft)">The reliable one. A legendary raid rotation together, rain or shine, and the heartbeat of the group.</p>
        <div class="gg-cal-next" data-cal-type="raidhour" style="margin-top:12px;padding-top:10px;border-top:1px dashed var(--gg-paper-edge);font-size:13px;color:var(--gg-ink-mute);display:none">
          <span class="gg-fd" style="color:var(--gg-blue-deep);font-size:12px;letter-spacing:.03em">NEXT:</span>
          <span class="gg-cal-next-text"></span>
        </div>
      </div>

      <!-- Monthly -->
      <div class="gg-papercard" style="transform:rotate(.8deg)">
        <div class="gg-tape" style="width:70px;top:-13px;left:22px;transform:rotate(-7deg)"></div>
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
          <div class="gg-icon-sq" style="background:var(--gg-tint-orange)"><div class="gg-pball" style="width:20px;height:20px;color:var(--gg-orange)"></div></div>
          <span style="font-family:'Fredoka';font-weight:600;font-size:12px;color:var(--gg-orange);background:var(--gg-tint-orange);padding:3px 9px;border-radius:6px">EVERY MONTH</span>
        </div>
        <div class="gg-fd" style="font-size:21px;margin:0 0 5px;color:var(--gg-navy)">Community Day</div>
        <p style="margin:0;font-size:15px;color:var(--gg-ink-soft)">Niantic's monthly spotlight, with shiny hunts, trades, and a mid-day meetup at the park.</p>
        <div class="gg-cal-next" data-cal-type="communityday" style="margin-top:12px;padding-top:10px;border-top:1px dashed var(--gg-paper-edge);font-size:13px;color:var(--gg-ink-mute);display:none">
          <span class="gg-fd" style="color:var(--gg-orange-deep);font-size:12px;letter-spacing:.03em">NEXT:</span>
          <span class="gg-cal-next-text"></span>
        </div>
      </div>

      <!-- Annual -->
      <div class="gg-papercard" style="transform:rotate(0.7deg)">
        <div class="gg-tape" style="width:68px;top:-13px;left:auto;right:26px;transform:rotate(-6deg)"></div>
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
          <div class="gg-icon-sq" style="background:var(--gg-tint-green)"><div class="gg-pball" style="width:20px;height:20px;color:var(--gg-green)"></div></div>
          <span style="font-family:'Fredoka';font-weight:600;font-size:12px;color:var(--gg-green-deep);background:var(--gg-tint-green);padding:3px 9px;border-radius:6px">THE BIG ONES</span>
        </div>
        <div class="gg-fd" style="font-size:21px;margin:0 0 5px;color:var(--gg-navy)">GO Fest &amp; majors</div>
        <p style="margin:0;font-size:15px;color:var(--gg-ink-soft)">The tentpole events like GO Fest, GO Tour, and city takeovers. Full-day operations with raid ops built in-house.</p>
        <div class="gg-cal-next" data-cal-type="major" style="margin-top:12px;padding-top:10px;border-top:1px dashed var(--gg-paper-edge);font-size:13px;color:var(--gg-ink-mute);display:none">
          <span class="gg-fd" style="color:var(--gg-green-deep);font-size:12px;letter-spacing:.03em">NEXT:</span>
          <span class="gg-cal-next-text"></span>
        </div>
      </div>
    </div>
  </section>


  <!-- ---------- PHOTO WALL (4 real photos) ---------- -->
  <section class="gg-band" style="padding-top:34px;padding-bottom:40px">
    <div style="display:flex;align-items:baseline;gap:12px;margin-bottom:20px;flex-wrap:wrap">
      <h2 class="gg-fd" style="font-size:26px;color:var(--gg-navy);margin:0">The photo wall</h2>
      <span class="gg-cav" style="font-size:20px;color:var(--gg-orange)">shots from events we've hosted</span>
    </div>
    <div class="gg-photowall">
      <div class="gg-polaroid" style="transform:rotate(-3deg)">
        <div class="ph"><img src="https://ggpogo.com/wp-content/uploads/2026/06/IMG_0773-scaled.jpeg" alt="GO Tour meetup, February 2026"></div>
        <div class="cap">Go Tour</div>
      </div>
      <div class="gg-polaroid" style="transform:rotate(2deg);margin-top:14px">
        <div class="ph"><img src="https://ggpogo.com/wp-content/uploads/2026/05/20260224_025735871_iOS-scaled.png" alt="BT91 community meetup, February 2026"></div>
        <div class="cap">BT91 Meetup</div>
      </div>
      <div class="gg-polaroid" style="transform:rotate(-1.5deg)">
        <div class="ph"><img src="https://ggpogo.com/wp-content/uploads/2026/05/IMG_1932-scaled.jpeg" alt="Kanto Gmax rerun event, April 2026"></div>
        <div class="cap">Kanto Gmax</div>
        
      </div>
      <div class="gg-polaroid" style="transform:rotate(3deg);margin-top:10px">
        <div class="ph"><img src="https://ggpogo.com/wp-content/uploads/2026/05/photo-706_singular_display_fullPicture-scaled.jpeg" alt="Kanto Gmax rerun event, April 2026"></div>
        <div class="cap">Kanto Gmax</div>
      </div>
      <div style="flex:none;width:180px;align-self:center;padding-left:8px">
        <a href="https://discord.gg/xk6AgkMgtv" class="gg-cav" style="font-size:24px;color:var(--gg-ink-soft);line-height:1.15;text-decoration:none">more in the Discord →</a>
      </div>
    </div>
  </section>


  <!-- ---------- STATS BAND (live-wired w/ fallback) ---------- -->
  <section class="gg-band gg-stats">
    <div class="gg-stats-row">
      <div class="gg-stat">
        <div class="n" data-stat="members">9,100+</div>
        <div class="l">trainers in the community</div>
      </div>
      <div class="divider"></div>
      <div class="gg-stat">
        <div class="n" data-stat="eventsThisYear">100+</div>
        <div class="l">events hosted this year</div>
      </div>
      <div class="divider"></div>
      <div class="gg-stat">
        <div class="n" data-stat="avgRaidHour">120+</div>
        <div class="l">avg. at Raid Hour</div>
      </div>
      <div class="divider"></div>
      <div class="gg-stat">
        <div class="n" data-stat="since">2024</div>
        <div class="l">community since</div>
      </div>
    </div>
  </section>


  <!-- ---------- MEET YOUR AMBASSADOR (short, low ego) ---------- -->
  <section class="gg-band gg-ambassador" style="position:relative;overflow:hidden">
    <div class="gg-pball" style="width:120px;height:120px;color:rgba(125,194,92,.10);position:absolute;right:-30px;top:-24px;pointer-events:none"></div>
    <div class="gg-polaroid" style="width:280px;transform:rotate(-3deg)">
      <!-- Swap this src for a real photo of you when ready. -->
      <div class="ph" style="height:220px"><img src="https://ggpogo.com/wp-content/uploads/2026/05/ericbg.png" alt="Eric, Garden Grove Pokémon GO ambassador" style="width:100%;height:100%;object-fit:cover;object-position:center top;display:block"></div>
      <div class="cap">your local ambassador</div>
    </div>
    <div>
      <div class="gg-eyebrow" style="margin-bottom:10px">Meet your ambassador</div>
      <h2 class="gg-fd" style="font-size:30px;color:var(--gg-navy);margin:0 0 14px;line-height:1.1">Hi, I'm Eric.</h2>
      <p style="font-size:17px;color:var(--gg-ink-soft);margin:0 0 14px;line-height:1.55">I'm the Niantic Community Ambassador for Garden Grove, and I've been running things here since 2024 alongside co-ambassador Daniel. New to the group, or new to raiding? Say hi in the Discord and we'll get you sorted.</p>
      <a href="/about/" class="gg-cav" style="font-size:22px;color:var(--gg-orange);text-decoration:none">more about the community →</a>
    </div>
  </section>


</div>

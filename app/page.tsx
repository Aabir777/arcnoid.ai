import Link from "next/link";

function MessagePreview() {
  return <div className="demo-frame"><div className="demo-phone"><div className="demo-notch"/><div className="demo-status">9:41 <span>●●● ▰</span></div><div className="demo-title">‹ <b>Arcnoids</b><small>iMessage</small></div><div className="demo-thread"><div className="demo-date">Today 9:38 AM</div><div className="demo-msg sent">Can you move my dentist appointment to next Thursday morning? And push dinner to 8?</div><div className="demo-msg received">Done. Your dentist is now booked for Thursday at 10:30 AM. I moved dinner to 8 PM too.</div><div className="demo-msg sent">Perfect, thank you!</div><div className="demo-msg received">Of course. I’ll keep an eye on both and let you know if anything changes.</div></div><div className="demo-compose">＋ <span>iMessage</span> ◉</div></div></div>;
}
function FlightPreview() {
  return <div className="demo-frame"><div className="demo-phone"><div className="demo-notch"/><div className="demo-status">9:41 <span>●●● ▰</span></div><div className="demo-title">‹ <b>Arcnoids</b><small>iMessage</small></div><div className="flight-chat"><div className="demo-msg received">Morning! Your flight to Delhi is delayed two hours, now leaving at 11:40.</div><div className="demo-msg received">I’ve already checked you in and moved your airport ride to 9:15.</div><div className="boarding"><small>BOARDING PASS</small><div><b>MAA</b><span>✈</span><b>DEL</b></div><p>CHENNAI　　　NEW DELHI</p><div className="boarding-meta"><span>BOARDS<br/><b>11:10</b></span><span>GATE<br/><b>B12</b></span><span>SEAT<br/><b>14C</b></span></div></div><div className="demo-msg received">I’ll keep watching it and let you know if anything changes.</div></div><div className="demo-compose">＋ <span>iMessage</span> ◉</div></div></div>;
}
function CallPreview() {
  return <div className="demo-frame call-frame"><div className="call-phone"><div className="call-time">9:41</div><div className="call-person"><div className="call-icon">a</div><small>calling mobile…</small><b>Arcnoids</b></div><div className="call-actions"><span>⌕</span><span>◉</span><span>×</span></div></div></div>;
}
function PaymentPreview() {
  return <div className="demo-frame"><div className="demo-phone"><div className="demo-notch"/><div className="demo-status">9:41 <span>●●● ▰</span></div><div className="demo-title">‹ <b>Arcnoids</b><small>iMessage</small></div><div className="payment-chat"><div className="demo-msg received">Your electricity bill came in at ₹2,480, due Friday. Want me to pay it?</div><div className="demo-msg sent">Yes, please.</div><div className="demo-msg received">Tap to approve. Nothing gets paid until you do.</div><div className="pay-card"><small>PAYMENT REQUEST</small><h3>₹2,480</h3><p>Electricity bill</p><div className="pay-brand">● UPI <b>Arcnoids</b></div><div className="pay-approve">Review and approve</div></div></div><div className="demo-compose">＋ <span>iMessage</span> ◉</div></div></div>;
}
export default function Home() {
 return <main className="instinct-clone">
  <header className="ic-nav"><Link href="/" className="ic-brand"><span className="ic-mark">a</span> arcnoids</Link><Link href="/workspace" className="ic-login">Log in</Link></header>
  <div className="ic-container">
   <section className="ic-section ic-first"><div className="ic-copy"><h1>A personal assistant that understands what’s important to you.</h1><h2>Hand off the things on your to-do list</h2><p>Ask Arcnoids to book a table, find a flight home, or sort out and pay this month’s bills. It can even plan a trip with your friends, from picking dates to booking the stay.</p></div><MessagePreview/></section>
   <section className="ic-section"><div className="ic-copy"><p>Just text Arcnoids what needs to move. It can reschedule appointments, update your plans and keep everything organised for you.</p></div><FlightPreview/></section>
   <section className="ic-section"><div className="ic-copy"><h2>Use it wherever you are</h2><p>Text it or call it, just like you would a friend. Arcnoids is being built for the messaging apps you already use, with a dedicated app experience too.</p></div><CallPreview/></section>
   <section className="ic-section"><div className="ic-copy"><h2>Private and secure by design</h2><p>Your information stays yours. Arcnoids only sees what you connect, checks with you before sensitive actions, and lets you control its access.</p></div><PaymentPreview/></section>
   <section className="ic-section ic-last"><div className="ic-copy"><h2>Works with everything you already use</h2><p>Arcnoids connects to your email, calendar, documents and the apps you already use. Connect once and stay in control of what it can see and do.</p></div><div className="ic-integrations"><span>Mail</span><span>Calendar</span><span>Messages</span><span>Documents</span><span>More apps</span></div></section>
  </div>
  <footer className="ic-footer"><Link href="/" className="ic-brand"><span className="ic-mark">a</span> arcnoids</Link><Link href="/workspace">Log in</Link><small>© 2026 Arcnoids AI</small></footer>
 </main>
}

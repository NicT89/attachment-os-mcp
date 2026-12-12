import './globals.css';
export const metadata = { title: 'Attachment OS', description: 'Educational relationship reflection and private report management.' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><header className="site-header"><a className="brand" href="/">Attachment OS</a><nav aria-label="Main navigation"><a href="https://attachment-os.buildai.chatgpt.site">Website</a><a href="/account">My report</a><a href="/support">Support</a></nav></header>{children}<footer><span>Launch99 Agency · Attachment OS</span><nav aria-label="Legal navigation"><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/support">Support</a><a href="/review">Reviewer demo</a></nav></footer></body></html>;
}

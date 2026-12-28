import type { Metadata } from 'next';
import { Noto_Sans_Thai, Noto_Serif_Thai } from 'next/font/google';
import './globals.css';

const publicSiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://engma-thailand.hongthayban.chatgpt.site';

const notoThai = Noto_Sans_Thai({
  variable: '--font-noto-thai',
  subsets: ['thai', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
});

const notoSerifThai = Noto_Serif_Thai({
  variable: '--font-noto-serif-thai',
  subsets: ['thai', 'latin'],
  weight: ['400', '700'],
});

export const metadata: Metadata = {
  metadataBase: new URL(publicSiteUrl),
  title: 'Engma Thailand | บริการทรัพยากรบุคคลจีน-ไทย',
  description: 'พันธมิตรด้านบริการทรัพยากรบุคคลแบบครบวงจร เพื่อสนับสนุนธุรกิจจีนในการลงทุนและเติบโตอย่างยั่งยืนในประเทศไทย',
  openGraph: {
    type: 'website',
    locale: 'th_TH',
    url: publicSiteUrl,
    siteName: 'Engma Thailand',
    title: 'Engma Thailand | People. Business. Beyond.',
    description: 'พันธมิตรทรัพยากรบุคคลจีน-ไทยครบวงจร',
    images: [{ url: `${publicSiteUrl}/og.png`, width: 1734, height: 907, alt: 'Engma Thailand - People. Business. Beyond.' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Engma Thailand | People. Business. Beyond.',
    description: 'พันธมิตรทรัพยากรบุคคลจีน-ไทยครบวงจร',
    images: [`${publicSiteUrl}/og.png`],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body className={`${notoThai.variable} ${notoSerifThai.variable}`}>{children}</body>
    </html>
  );
}

import './globals.css';
export const metadata = { title: 'Nuzlocke Log' };
export default function Layout({ children }) {
    return <html lang="en">
        <body>{children}
        </body>
    </html>;
}

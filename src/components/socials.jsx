/** @param {{ links?: { _key: string, label: string, url: string }[] }} props */
export default function Socials({ links = [] }) {
    return (
        <div className="text-sm flex flex-col absolute bottom-4 right-6 gap-2 text-right z-30">
            {links.map((link) => (
                <a key={link._key} href={link.url} target="_blank" rel="noopener noreferrer"
                    className="items-center gap-2 transition-transform duration-200 hover:scale-105 origin-right drop-shadow-sm">
                    <span>{link.label}</span>
                </a>
            ))}
        </div>
    )
}

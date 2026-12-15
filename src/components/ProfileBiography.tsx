import { type ReactNode } from "react"
import { Trans } from "react-i18next"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faRust } from "@fortawesome/free-brands-svg-icons"
import { useProfile } from "@/hooks/useProfile"
import { useLanguage } from "@/hooks/useLanguage"

const AffiliationLink = ({ href, icon, children }: { href: string; icon: ReactNode; children?: ReactNode }) => (
    <a href={href} className="affiliation" target="_blank" rel="noopener noreferrer">
        <span aria-hidden="true" className="affiliation-icon">
            {icon}
        </span>
        <span className="min-w-0">{children}</span>
    </a>
)
const affiliationIcon = (name: string) => <img src={`/images/affiliations/${name}.svg`} alt="" />

const companies = {
    blue: { href: "https://www.blueorigin.com/", icon: "blue-origin-icon" },
    nominal: { href: "https://nominal.io/", icon: "nominal-icon" },
}

export const CompanyLink = ({ href, children }: { href: string; children?: ReactNode }) => {
    const company = Object.values(companies).find((item) => item.href === href)
    if (!company)
        return (
            <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
            </a>
        )
    return (
        <AffiliationLink href={href} icon={<span className={company.icon} />}>
            {children}
        </AffiliationLink>
    )
}

export const ProfileBiography = () => {
    const { t } = useLanguage()
    const profileId = useProfile().id
    const links = {
        rust: (
            <AffiliationLink
                href="https://rust-lang.org/governance/people/nuzzles/"
                icon={<FontAwesomeIcon icon={faRust} className="size-full" />}
            />
        ),
        bevy: <AffiliationLink href="https://github.com/bevyengine/bevy" icon={affiliationIcon("bevy")} />,
        trunk: <AffiliationLink href="https://github.com/trunk-rs/trunk" icon={affiliationIcon("wasm")} />,
        linebender: <AffiliationLink href="https://linebender.org/" icon={affiliationIcon("linebender")} />,
        mcp: <AffiliationLink href="https://github.com/modelcontextprotocol" icon={affiliationIcon("mcp")} />,
        blue: <CompanyLink href={companies.blue.href} />,
        nominal: <CompanyLink href={companies.nominal.href} />,
        uf: <a href="https://www.ufl.edu/" target="_blank" rel="noopener noreferrer" />,
    }
    return (
        <p className="biography">
            <Trans t={t} i18nKey={`home.biographies.${profileId}.introduction`} components={links} />
        </p>
    )
}

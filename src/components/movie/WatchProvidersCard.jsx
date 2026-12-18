import { ExternalLink, Tv } from 'lucide-react';
import { getProviderLogoUrl } from '../../utils/formatters';
import { COUNTRY_MAP } from '../../utils/constants';
import { CountrySelector } from '../common/CountrySelector';

function ProviderGroup({ title, providers = [] }) {
  if (!Array.isArray(providers) || providers.length === 0) return null;

  return (
    <div className="space-y-2.5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cinema-subtle">
        {title}
      </p>
      <div className="flex flex-wrap gap-2.5">
        {providers.map((provider) => {
          const logo = getProviderLogoUrl(provider.logo_path, 'w92');
          return (
            <div
              key={provider.provider_id}
              title={provider.provider_name}
              className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-2.5 py-1.5"
            >
              {logo ? (
                <img
                  src={logo}
                  alt={provider.provider_name}
                  className="h-7 w-7 rounded-md object-cover"
                />
              ) : (
                <Tv className="h-4 w-4 text-cinema-gold" />
              )}
              <span className="text-xs font-medium text-zinc-200">
                {provider.provider_name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function WatchProvidersCard({
  providersPayload,
  region,
  onRegionChange,
}) {
  const countryData = providersPayload?.results?.[region] || null;
  const countryName = COUNTRY_MAP[region]?.name || region;
  const hasAny =
    countryData &&
    (countryData.flatrate?.length ||
      countryData.rent?.length ||
      countryData.buy?.length ||
      countryData.ads?.length);

  return (
    <section className="glass-surface relative z-20 space-y-5 rounded-2xl p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-lg font-semibold text-white">
            Where to Watch
          </h2>
          <p className="mt-1 text-xs text-cinema-muted">
            Streaming, rental, and purchase availability by country.
          </p>
        </div>

        <CountrySelector
          value={region}
          onChange={onRegionChange}
          compact
          align="right"
          className="w-full sm:w-52"
        />
      </div>

      {hasAny ? (
        <div className="space-y-4">
          <ProviderGroup title="Stream" providers={countryData.flatrate} />
          <ProviderGroup title="Free with Ads" providers={countryData.ads} />
          <ProviderGroup title="Rent" providers={countryData.rent} />
          <ProviderGroup title="Buy" providers={countryData.buy} />

          {countryData.link && (
            <div className="pt-1">
              <a
                href={countryData.link}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-cinema-gold transition-colors hover:text-cinema-gold-hover"
              >
                <span>View full availability in {countryName}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-white/[0.08] bg-black/25 p-4 text-xs text-cinema-muted sm:text-sm">
          No streaming, rent, or buy provider data is available for{' '}
          <strong className="text-zinc-200">{countryName}</strong>.
        </div>
      )}
    </section>
  );
}

export default WatchProvidersCard;

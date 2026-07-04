import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { isCityId } from '../data/cities';
import { useSectorData } from '../hooks/useSectorData';
import { useAppStore } from '../store/useAppStore';
import { CityMap } from '../components/CityMap';
import { CityIntro } from '../components/CityIntro';
import { Legend } from '../components/Legend';
import { BudgetFilter } from '../components/BudgetFilter';
import { SearchBar } from '../components/SearchBar';

export function CityPage() {
  const { city } = useParams();
  const valid = isCityId(city);
  const data = useSectorData(valid ? city : 'gurgaon');
  const introSeen = useAppStore((s) => s.introSeen);
  const markIntroSeen = useAppStore((s) => s.markIntroSeen);

  const alreadySeen = valid ? !!introSeen[city] : true;
  const [introDone, setIntroDone] = useState(alreadySeen);

  useEffect(() => {
    if (valid) document.title = `${data.city.name} · HabiTag`;
  }, [valid, data.city.name]);

  // Re-arm the intro whenever a *new* city (not yet seen this session) is opened.
  useEffect(() => {
    if (valid && !introSeen[city]) setIntroDone(false);
  }, [valid, city, introSeen]);

  if (!valid) return <Navigate to="/" replace />;

  return (
    <motion.div
      className="relative mt-14 h-[calc(100svh-3.5rem)] w-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <CityMap city={city} skipEntrance={!introDone} />

      {!introDone && (
        <CityIntro
          city={city}
          onComplete={() => {
            markIntroSeen(city);
            setIntroDone(true);
          }}
        />
      )}

      {/* floating controls */}
      <div className="pointer-events-auto absolute left-3 top-3 z-20 flex items-center gap-2">
        <SearchBar city={city} />
      </div>
      <BudgetFilter sectors={data.sectors} />
      <Legend sectors={data.sectors} />

      {/* city title watermark */}
      <div className="pointer-events-none absolute bottom-16 right-4 z-10 hidden text-right md:bottom-6 md:block">
        <h1 className="font-display text-3xl font-bold text-paper/10">{data.city.name}</h1>
        <p className="text-xs text-paper/10">{data.city.blurb}</p>
      </div>
    </motion.div>
  );
}

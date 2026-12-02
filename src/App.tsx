import React from 'react';
import {MotionConfig} from 'motion/react';
import {StoreProvider} from './context/StoreContext';
import {HeaderAndHero} from './components/HeaderAndHero';
import {CollectionSection} from './components/CollectionSection';
import {ReviewsSection} from './components/ReviewsSection';
import {OrderTrackerAndContact} from './components/OrderTrackerAndContact';
import {DrawersAndModals} from './components/DrawersAndModals';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <div className="min-h-screen flex flex-col bg-white text-[#061128]">
          <HeaderAndHero />
          <main className="flex-1">
            <CollectionSection />
            <ReviewsSection />
            <OrderTrackerAndContact />
          </main>
          <DrawersAndModals />
        </div>
      </StoreProvider>
    </MotionConfig>
  );
}

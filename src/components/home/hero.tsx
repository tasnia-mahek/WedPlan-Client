"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, ShieldCheck, Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const textVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

export function Hero() {
  return (
    <section className="relative isolate flex min-h-[90svh] items-center overflow-hidden bg-wine">
      <motion.div
        className="absolute inset-0 -z-20"
        animate={{ scale: [1, 1.08] }}
        transition={{ duration: 14, ease: "easeInOut", repeat: Infinity, repeatType: "reverse" }}
      >
        <Image
          src="/images/hero.jpeg"
          alt="Bride in traditional wedding attire in the golden evening light"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_30%]"
        />
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-wine/90 via-wine/65 to-wine/15" />

      <div className="mx-auto w-full max-w-7xl px-4 pb-20 pt-32 sm:px-6 lg:px-10 lg:pb-24">
        <motion.div
          className="max-w-3xl"
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.14 } } }}
        >
          <motion.div variants={textVariants} transition={{ duration: 0.8, ease: "easeOut" }}>
            <Badge variant="outline" className="h-auto gap-2 border-gold/80 bg-wine/20 px-4 py-2 text-sm text-champagne">
              <ShieldCheck aria-hidden="true" className="size-4" />
              Trusted wedding services across Bangladesh
            </Badge>
          </motion.div>
          <motion.h1
            variants={textVariants}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mt-7 font-serif text-5xl leading-[1.12] text-white sm:text-6xl lg:text-7xl"
          >
            From Yes to I Do,
            <br />
            <span className="italic text-champagne">all in one place.</span>
          </motion.h1>
          <motion.p
            variants={textVariants}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mt-6 max-w-xl text-base leading-7 text-white/85 sm:text-lg sm:leading-8"
          >
            Discover photographers, venues, florists and more. Compare prices and send a booking request in minutes.
          </motion.p>
          <motion.div
            variants={textVariants}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mt-8 flex flex-col gap-3 sm:flex-row"
          >
            <Button
              size="lg"
              nativeButton={false}
              role="link"
              className="h-12 rounded-full bg-white px-6 text-base text-wine hover:bg-secondary"
              render={<Link href="/services"><ArrowRight aria-hidden="true" className="order-2 size-4" />Explore Wedding Services</Link>}
            />
            <Button
              size="lg"
              variant="outline"
              nativeButton={false}
              role="link"
              className="h-12 rounded-full border-white/65 bg-transparent px-6 text-base text-white hover:bg-white/10 hover:text-white"
              render={<Link href="/sign-up?role=vendor"><Store aria-hidden="true" className="size-4" />Join as a Vendor</Link>}
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
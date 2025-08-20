"use client"

import { useEffect, useRef } from "react"
import { useInView } from "react-intersection-observer"
import { motion } from "framer-motion"

interface Feature {
  title: string
  description: string
}

interface AnimatedFeaturesProps {
  features: Feature[]
}

export function AnimatedFeatures({ features }: AnimatedFeaturesProps) {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  })

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
      },
    },
  }

  return (
    <motion.dl
      ref={ref}
      className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3"
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      variants={containerVariants}
    >
      {features.map((feature, index) => (
        <motion.div
          key={feature.title}
          className="flex flex-col items-start"
          variants={itemVariants}
        >
          <dt className="text-lg font-semibold leading-7 text-gray-900">
            {feature.title}
          </dt>
          <dd className="mt-1 text-base leading-7 text-gray-600">
            {feature.description}
          </dd>
        </motion.div>
      ))}
    </motion.dl>
  )
}

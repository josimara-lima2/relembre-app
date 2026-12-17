import { forwardRef, type ComponentType, useState } from "react"
import { motion } from "framer-motion"

const randomColor = () =>
  `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, "0")}`

// ROTATE HOC
export  function withRotate(Component: ComponentType<any>): ComponentType<any> {
  return forwardRef((props, ref) => (
    <Component
      ref={ref}
      {...props}
      animate={{ rotate: 90 }}
      transition={{ duration: 2 }}
    />
  ))
}

// HOVER HOC
export function withHover(Component: ComponentType<any>): ComponentType<any> {
  return forwardRef((props, ref) => (
    <Component ref={ref} {...props} whileHover={{ scale: 1.05 }} />
  ))
}

// RANDOM COLOR HOC
export function withRandomColor(Component: ComponentType<any>): ComponentType<any> {
  return forwardRef((props, ref) => {
    const [background, setBackground] = useState("#0099FF")

    return (
      <Component
        ref={ref}
        {...props}
        animate={{ background }}
        onClick={() => setBackground(randomColor())}
      />
    )
  })
}

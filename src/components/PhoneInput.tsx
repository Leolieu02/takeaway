'use client'

import React, { useState } from 'react'
import PhoneInputReact from 'react-phone-number-input'
import { isValidPhoneNumber, parsePhoneNumber } from 'libphonenumber-js'
import { Label } from '@/components/ui/label'
import 'react-phone-number-input/style.css'

interface PhoneInputProps {
  value: string
  onChange: (value: string) => void
  label?: string
  placeholder?: string
  required?: boolean
  className?: string
}

export default function PhoneInput({ 
  value, 
  onChange, 
  label = "Telefonnummer",
  placeholder = "+47 123 45 678",
  required = false,
  className = ""
}: PhoneInputProps) {
  const [error, setError] = useState<string>('')
  const [touched, setTouched] = useState(false)

  const validatePhoneNumber = (phoneValue: string): string => {
    if (!phoneValue && required) {
      return 'Telefonnummer er påkrevd'
    }
    
    if (!phoneValue) {
      return '' // Not required and empty is ok
    }

    try {
      // Check if it's a valid phone number
      if (!isValidPhoneNumber(phoneValue)) {
        return 'Ugyldig telefonnummer'
      }

      // Parse the phone number to get more details
      const phoneNumber = parsePhoneNumber(phoneValue)
      
      // Check if it's a Norwegian number or mobile number
      if (phoneNumber?.country === 'NO') {
        // Norwegian numbers are valid
        return ''
      } else if (phoneNumber?.getType() === 'MOBILE') {
        // Mobile numbers from other countries are acceptable
        return ''
      } else {
        return 'Vennligst oppgi et gyldig norsk telefonnummer'
      }
    } catch {
      return 'Ugyldig telefonnummer format'
    }
  }

  const handleChange = (phoneValue: string | undefined) => {
    const newValue = phoneValue || ''
    onChange(newValue)
    
    if (touched) {
      const validationError = validatePhoneNumber(newValue)
      setError(validationError)
    }
  }

  const handleBlur = () => {
    setTouched(true)
    const validationError = validatePhoneNumber(value)
    setError(validationError)
  }

  const isValid = !error || !touched

  return (
    <div className={`phone-input-wrapper ${!isValid ? 'error' : ''} ${className}`}>
      {label && (
        <Label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </Label>
      )}
      
      <PhoneInputReact
        id="phone"
        international
        defaultCountry="NO"
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        className={`phone-input-enhanced ${!isValid ? 'error' : ''}`}
        countrySelectProps={{
          className: "country-select-enhanced"
        }}
        numberInputProps={{
          className: "number-input-enhanced"
        }}
      />
      
      {error && touched && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
      
      {!error && touched && value && (
        <p className="mt-1 text-sm text-green-600">✓ Gyldig telefonnummer</p>
      )}
      
      <p className="mt-1 text-xs text-gray-500">
        Norske nummer: +47 123 45 678 eller internasjonale mobilnummer
      </p>
    </div>
  )
}

// Export validation function for use in forms
export const validateNorwegianPhone = (phoneValue: string, required: boolean = false): string => {
  if (!phoneValue && required) {
    return 'Telefonnummer er påkrevd'
  }
  
  if (!phoneValue) {
    return ''
  }

  try {
    if (!isValidPhoneNumber(phoneValue)) {
      return 'Ugyldig telefonnummer'
    }

    const phoneNumber = parsePhoneNumber(phoneValue)
    
    if (phoneNumber?.country === 'NO' || phoneNumber?.getType() === 'MOBILE') {
      return ''
    } else {
      return 'Vennligst oppgi et gyldig norsk telefonnummer'
    }
  } catch {
    return 'Ugyldig telefonnummer format'
  }
} 
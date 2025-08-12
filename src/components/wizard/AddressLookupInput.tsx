"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X } from 'lucide-react';

interface Address {
  adressetekst?: string;
  postnummer?: string;
  poststed?: string;
  adressenavn?: string;
  nummer?: string;
  bokstav?: string;
  adgangsadresseId?: string;
  kommunenummer?: string;
  gardsnummer?: string;
  bruksnummer?: string;
}

interface AddressResponse {
  adresser: Address[];
}

interface AddressLookupInputProps {
  value?: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  error?: boolean;
  className?: string;
}

const AddressLookupInput: React.FC<AddressLookupInputProps> = ({ 
  value, 
  onChange, 
  label, 
  placeholder,
  error = false,
  className = ""
}) => {
  const [inputValue, setInputValue] = useState(value || "");
  const [suggestions, setSuggestions] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isAddressSelected, setIsAddressSelected] = useState(false);

  const fetchAddresses = useCallback(async (searchTerm: string) => {
    if (searchTerm.length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch(
        `https://ws.geonorge.no/adresser/v1/sok?sok=${encodeURIComponent(searchTerm)}&fuzzy=true&treffPerSide=7&side=0`
      );
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data: AddressResponse = await response.json();
      setSuggestions(data.adresser || []);
      setShowSuggestions(true);
    } catch (error) {
      console.error("Failed to fetch addresses:", error);
      setSuggestions([]);
      setShowSuggestions(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAddressSelected || !inputValue || inputValue === value) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
    }
    const timerId = setTimeout(() => {
      fetchAddresses(inputValue);
    }, 500);

    return () => {
      clearTimeout(timerId);
    };
  }, [inputValue, fetchAddresses, value, isAddressSelected]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const currentInputValue = e.target.value;
    setInputValue(currentInputValue);
    if (isAddressSelected && currentInputValue !== value) {
      setIsAddressSelected(false);
    }
    if (!currentInputValue) {
        setIsAddressSelected(false);
        onChange("");
    }
  };

  const handleSuggestionClick = (address: Address) => {
    let constructedAddress = address.adressetekst || "";
    const postalInfo = (address.postnummer && address.poststed) 
      ? `, ${address.postnummer} ${address.poststed}`
      : "";

    if (address.adressetekst) {
      if (address.postnummer && !address.adressetekst.includes(address.postnummer)) {
        constructedAddress += postalInfo;
      }
    } else {
      constructedAddress = `${address.adressenavn || ''} ${address.nummer || ''}${address.bokstav || ''}`.trim();
      if (postalInfo) {
        constructedAddress += postalInfo;
      }
    }
    constructedAddress = constructedAddress.replace(/^,\s*/, '').trim();

    setInputValue(constructedAddress);
    onChange(constructedAddress);
    setSuggestions([]);
    setShowSuggestions(false);
    setIsAddressSelected(true);
  };
  
  const handleClearInput = () => {
    setInputValue("");
    onChange("");
    setIsAddressSelected(false);
    setShowSuggestions(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (target.closest('.address-lookup-container')) {
        return;
      }
      setShowSuggestions(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className={`relative address-lookup-container ${className}`}>
      {label && (
        <Label htmlFor="addressInput" className="text-sm font-semibold text-slate-700 mb-2 block">
          {label}
        </Label>
      )}
      <div className="relative">
        <Input
          id="addressInput"
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => {
            if (inputValue.length >= 3 && suggestions.length > 0 && !isAddressSelected) {
              setShowSuggestions(true);
            }
          }}
          placeholder={placeholder || "Start typing an address..."}
          className={`h-12 text-base transition-all duration-200 ${isAddressSelected ? 'pr-12' : ''} ${
            error 
              ? 'border-red-400 focus:ring-red-400 bg-red-50' 
              : 'border-slate-300 focus:border-amber-400 focus:ring-amber-400 bg-white hover:border-slate-400'
          }`}
          autoComplete="off"
        />
        {isLoading && !isAddressSelected && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-slate-500">
            <div className="w-4 h-4 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin"></div>
          </div>
        )}
        {isAddressSelected && inputValue && (
          <button
            type="button"
            onClick={handleClearInput}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all duration-200"
            aria-label="Clear address"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      {showSuggestions && suggestions.length > 0 && (
        <ul className="absolute z-50 w-full bg-white border border-slate-300 rounded-lg shadow-xl mt-1 max-h-60 overflow-y-auto">
          {suggestions.map((addr, index) => (
            <li
              key={addr.adgangsadresseId || `${addr.kommunenummer}-${addr.gardsnummer}-${addr.bruksnummer}-${index}`}
              onClick={() => handleSuggestionClick(addr)}
              className="px-4 py-3 hover:bg-amber-50 cursor-pointer text-sm text-slate-800 border-b border-slate-100 last:border-b-0 transition-colors duration-150"
            >
              <div className="font-medium text-slate-900">
                {addr.adressenavn} {addr.nummer}{addr.bokstav}
              </div>
              {(addr.postnummer && addr.poststed) && (
                <div className="text-xs text-slate-600 mt-1">
                  {addr.postnummer} {addr.poststed}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {showSuggestions && suggestions.length === 0 && inputValue.length >= 3 && !isLoading && (
         <div className="absolute z-50 w-full bg-white border border-slate-200 rounded-lg shadow-lg mt-1 p-4 text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              No addresses found for &apos;{inputValue}&apos;.
            </div>
        </div>
      )}
    </div>
  );
};

export default AddressLookupInput; 
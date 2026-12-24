"use client"

import { useState, useEffect, type ReactNode } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import Layout from "@/components/Layout"
import type { LucideIcon } from "lucide-react"
import {
  ChevronRight,
  ChevronLeft,
  Bolt,
  Nut,
  CircleDashed,
  Wrench,
  Link2,
  CircleDot,
  Settings,
  Layers,
  FileText,
  Phone,
  CheckCircle,
  MessageCircle,
} from "lucide-react"
import { useRFQ } from "@/contexts/RFQContext"
import { useCategoryProducts, type CategoryProductCard } from "@/hooks/useCategoryProducts"
import { createSlug } from "@/lib/slug"

type BannerSlide = {
  _id?: string
  id?: number
  title: string
  subtitle?: string
  highlight?: string
  image: string
  order?: number
}

type CategoryKey = "BOLTS" | "NUTS" | "WASHERS" | "SCREWS" | "HOOK & EYE" | "RIVETS" | "ATTACHMENTS" | "OTHER"

const HERO_SLIDE_LIMIT = 3

const FALLBACK_SLIDES: BannerSlide[] = [
  {
    id: 1,
    title: "Industrial Fasteners for UAE Projects",
    subtitle: "Bolts, nuts, washers, screws and specialty fasteners for industrial and project requirements.",
    highlight: "ENGINEERED PRECISION",
    image:
      "https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
  },
  {
    id: 2,
    title: "Fasteners for Demanding Applications",
    subtitle: "Reliable grades, materials and finishes for construction, steel, oil & gas, marine and engineering use.",
    highlight: "HEAVY LOAD READY",
    image:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
  },
  {
    id: 3,
    title: "Reliable Sourcing & Supply",
    subtitle: "Project and bulk-order support backed by an established international sourcing network.",
    highlight: "QUALITY ASSURED",
    image:
      "https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
  },
]

export default function SRKBoltHomepage({ children }: { children: ReactNode }) {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>("BOLTS")
  const [isRFQPopupOpen, setIsRFQPopupOpen] = useState(false)
  const [rfqProductName, setRfqProductName] = useState("")
  const [slides, setSlides] = useState<BannerSlide[]>(FALLBACK_SLIDES.slice(0, HERO_SLIDE_LIMIT))
  const [loadingSlides, setLoadingSlides] = useState(false)

  useEffect(() => {
    let isMounted = true

    const loadSlides = async () => {
      try {
        setLoadingSlides(true)
        const response = await fetch("/api/banners?page=home")

        if (!response.ok) {
          throw new Error("Failed to fetch banners")
        }

        const data = await response.json()
        if (!isMounted) return

        if (Array.isArray(data) && data.length > 0) {
          const sanitizedSlides: BannerSlide[] = data
            .filter((item: BannerSlide) => item && typeof item.image === "string")
            .map((item: BannerSlide, index: number) => ({
              ...item,
              title: item.title?.trim() || `Slide ${index + 1}`,
              subtitle: item.subtitle?.trim() || "",
              highlight: item.highlight?.trim() || "",
            }))
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

          setSlides(sanitizedSlides.slice(0, HERO_SLIDE_LIMIT))
        } else {
          setSlides(FALLBACK_SLIDES.slice(0, HERO_SLIDE_LIMIT))
        }
      } catch (error) {
        console.error("Error loading banners:", error)
        if (isMounted) {
          setSlides(FALLBACK_SLIDES.slice(0, HERO_SLIDE_LIMIT))
        }
      } finally {
        if (isMounted) {
          setLoadingSlides(false)
        }
      }
    }

    loadSlides()

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (slides.length === 0) {
      setCurrentSlide(0)
      return
    }

    setCurrentSlide((prev) => (prev >= slides.length ? 0 : prev))
  }, [slides.length])

  useEffect(() => {
    if (slides.length === 0) return

    const timer = setInterval(() => {
      setCurrentSlide((prev: number) => (prev + 1) % slides.length)
    }, 4000) // Change slide every 4 seconds

    return () => clearInterval(timer)
  }, [slides.length])

  const nextSlide = () => {
    if (slides.length === 0) return
    setCurrentSlide((prev: number) => (prev + 1) % slides.length)
  }

  const prevSlide = () => {
    if (slides.length === 0) return
    setCurrentSlide((prev: number) => (prev - 1 + slides.length) % slides.length)
  }

  type CategoryIcon =
    | { kind: "image"; src: string; alt: string }
    | { kind: "icon"; component: LucideIcon }

  const categories: Array<{ name: CategoryKey; icon: CategoryIcon }> = [
    { name: "BOLTS", icon: { kind: "image", src: "/icons8-bolt-64.png", alt: "Bolts Icon" } },
    { name: "NUTS", icon: { kind: "image", src: "/icons8-nut-64 (1).png", alt: "Nuts Icon" } },
    { name: "WASHERS", icon: { kind: "image", src: "/gasket.png", alt: "Washers Icon" } },
    { name: "SCREWS", icon: { kind: "image", src: "/screw (2).png", alt: "Screws Icon" } },
    { name: "HOOK & EYE", icon: { kind: "image", src: "/hookandeye.png", alt: "Hook and Eye Icon" } },
    { name: "RIVETS", icon: { kind: "image", src: "/rivet.png", alt: "Rivets Icon" } },
    { name: "ATTACHMENTS", icon: { kind: "icon", component: Settings } },
    { name: "OTHER", icon: { kind: "icon", component: Layers } },
  ]

  const { rfqCount, addToRFQ } = useRFQ()

  const {
    databaseProducts,
    loading: categoryLoading,
    error: categoryError,
  } = useCategoryProducts(selectedCategory)

  const handleWhatsAppClick = (product: CategoryProductCard) => {
    const phoneNumber = "971586600485" // WhatsApp number with country code
    const message = `Hello! I'm interested in this product:\n\nProduct Name: ${product.name}\nCategory: ${product.category}\n\nPlease provide more information about this product.`
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`
    window.open(whatsappUrl, "_blank")
  }

  return (
    <Layout>
      {/* Hero Section - Image Slider */}
      <section className="relative h-96 overflow-hidden">
        {/* Slides */}
        <div 
          className="flex transition-transform duration-500 ease-in-out h-full"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {slides.map((slide, index) => (
            <div key={slide._id ?? slide.id ?? index} className="w-full shrink-0 h-full relative">
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover"
              />
              {/* Dark overlay for better contrast */}
              <div className="absolute inset-0 bg-black/40"></div>
              
              {/* Title overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center text-white max-w-3xl mx-auto px-4">
                  {slide.highlight && (
                    <span className="inline-flex items-center justify-center bg-white/15 px-4 py-1.5 rounded-full uppercase tracking-[0.3em] text-xs md:text-sm font-semibold mb-4">
                      {slide.highlight}
                    </span>
                  )}
                  <h2 className="text-5xl md:text-7xl font-bold mb-4 drop-shadow-lg">
                    {slide.title}
                  </h2>
                  {slide.subtitle && (
                    <p className="mt-2 md:mt-4 text-white/80 text-base md:text-lg leading-relaxed">
                      {slide.subtitle}
                    </p>
                  )}
                  <a
                    href="/srk-fastener.pdf"
                    download
                    className="mt-6 inline-flex items-center gap-2 bg-white text-[#A02222] px-6 py-2.5 rounded-lg font-semibold border border-white hover:bg-[#A02222] hover:text-white transition-colors shadow-lg"
                  >
                    Download Catalogue
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Arrows */}
        <button 
          onClick={prevSlide}
          disabled={loadingSlides || slides.length <= 1}
          className="hidden md:flex absolute left-8 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white shadow-lg hover:shadow-xl rounded-full p-4 transition-all duration-300 transform hover:scale-110 z-10 disabled:opacity-60 disabled:hover:scale-100 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-8 h-8 text-gray-800" />
        </button>
        <button 
          onClick={nextSlide}
          disabled={loadingSlides || slides.length <= 1}
          className="hidden md:flex absolute right-8 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white shadow-lg hover:shadow-xl rounded-full p-4 transition-all duration-300 transform hover:scale-110 z-10 disabled:opacity-60 disabled:hover:scale-100 disabled:cursor-not-allowed"
        >
          <ChevronRight className="w-8 h-8 text-gray-800" />
        </button>
        
      </section>

      {/* Product Catalog Section */}
      <section className="py-16 bg-[#F9F9F9]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#2E1F44] mb-4">PRODUCT CATALOGUE</h2>
            <p className="text-[#555] text-lg max-w-3xl mx-auto">
              Explore 5,000+ fastener SKUs sourced from established manufacturers across India, Europe and the Far East, with solutions for industrial, construction, marine and engineering requirements.
            </p>
          </div>
          
          {/* Product Categories Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mb-12">
            {categories.map((category, index) => {
              const isSelected = selectedCategory === category.name
              return (
              <button
                key={index}
                onClick={() => setSelectedCategory(category.name as CategoryKey)}
                  className={`group p-4 rounded-xl text-center cursor-pointer transition-all duration-300 border ${
                    isSelected
                    ? 'bg-[#A02222] text-white border-[#A02222] shadow-lg'
                    : 'bg-[#EDEDED] text-[#2E1F44] border-transparent hover:border-[#A02222]/40 hover:shadow-md'
                  }`}
                >
                  <div
                    className={`w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isSelected
                        ? 'bg-white border border-[#A02222]/40 shadow-[0_6px_14px_rgba(160,34,34,0.35)]'
                        : 'bg-[#FCE9E9] border border-[#A02222]/20 shadow-[0_2px_6px_rgba(160,34,34,0.12)]'
                    }`}
                  >
                    {category.icon.kind === "image" ? (
                      <div className="relative flex items-center justify-center w-full h-full">
                        <Image
                          src={category.icon.src}
                          alt={category.icon.alt}
                          width={36}
                          height={36}
                          className={`w-8 h-8 object-contain transition-transform duration-300 ${
                            isSelected ? 'group-hover:scale-[1.08]' : 'group-hover:scale-[1.05]'
                }`}
                          style={{ filter: "brightness(0) saturate(100%)" }}
                        />
                      </div>
                    ) : (
                      <category.icon.component
                        className={`w-6 h-6 transition-transform duration-300 ${
                          isSelected
                            ? 'text-black group-hover:scale-[1.08]'
                            : 'text-black group-hover:scale-[1.05]'
                        }`}
                      />
                    )}
                  </div>
                <p className="text-sm font-semibold">{category.name}</p>
                  {isSelected && (
                  <div className="w-2 h-2 bg-white rounded-full mx-auto mt-2"></div>
                )}
              </button>
              )
            })}
          </div>
          
          {/* Product Grid */}
          {categoryError && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 text-center">
              {categoryError}
            </div>
          )}
          {categoryLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div key={idx} className="h-72 bg-white/60 border border-[#E5E5E5] rounded-xl animate-pulse" />
              ))}
            </div>
          ) : databaseProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#A02222]/30 bg-white/60 p-12 text-center text-[#2E1F44]/70 mb-8">
              Our online listings for this category are being updated. Contact our sales team with your standard, size, grade, finish and quantity for current availability and quotation.
            </div>
          ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 md:gap-4 mb-8">
              {databaseProducts.slice(0, 8).map((product) => (
              <div
                  key={product.id ?? product.name}
                  className="bg-white rounded-lg md:rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer"
                  onClick={() => {
                    const categoryParam = encodeURIComponent(product.category || selectedCategory)
                    window.location.href = `/view-details/${createSlug(product.name)}`
                  }}
                >
                {/* Product Image */}
                <div className="aspect-square bg-gray-50 flex items-center justify-center p-2 sm:p-3 md:p-4">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                
                {/* Product Name */}
                <div className="p-2 sm:p-3 md:p-4 text-center">
                  <h3 className="text-[11px] sm:text-xs md:text-sm lg:text-base font-semibold text-[#2E1F44] leading-tight line-clamp-2">{product.name}</h3>
                </div>
                
                {/* Buttons */}
                <div className="px-2 sm:px-3 md:px-4 pb-2 sm:pb-3 md:pb-4">
                  <div className="flex flex-nowrap gap-1 sm:gap-1.5 md:gap-2 mb-2 sm:mb-2.5 md:mb-3">
                    <button 
                      onClick={(e) => {
                          e.stopPropagation() // Prevent card click
                          const categoryParam = encodeURIComponent(product.category || selectedCategory)
                          window.location.href = `/view-details/${createSlug(product.name)}`
                        }}
                      className="flex-1 border border-[#2E1F44] text-[#2E1F44] text-[9px] sm:text-[10px] md:text-xs font-semibold py-1.5 sm:py-2 rounded-md transition-colors duration-200 flex items-center justify-center gap-0.5 sm:gap-1 hover:bg-[#A02222] hover:text-white hover:border-[#A02222] whitespace-nowrap"
                    >
                      <FileText className="hidden sm:block w-3 h-3 shrink-0" />
                      <span className="hidden sm:inline">VIEW-DETAIL</span>
                      <span className="sm:hidden">VIEW</span>
                    </button>
                    <button 
                      onClick={(e) => {
                          e.stopPropagation() // Prevent card click
                          handleWhatsAppClick(product)
                        }}
                      className="flex-1 bg-[#25D366] hover:bg-[#1ebe5a] text-white text-[9px] sm:text-[10px] md:text-xs font-semibold py-1.5 sm:py-2 rounded-md transition-colors duration-200 flex items-center justify-center gap-0.5 sm:gap-1 whitespace-nowrap"
                    >
                      <MessageCircle className="hidden sm:block w-3 h-3 shrink-0" />
                      <span className="hidden sm:inline">WHATSAPP</span>
                      <span className="sm:hidden">WA</span>
                    </button>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation() // Prevent card click
                      setRfqProductName(product.name)
                      setIsRFQPopupOpen(true)
                      addToRFQ(product.name, product.image)
                    }}
                    className="w-full bg-[#A02222] hover:bg-[#2E1F44] text-white text-[9px] sm:text-[10px] md:text-xs font-semibold py-1.5 sm:py-2 rounded-md transition-colors duration-200"
                  >
                    ADD TO RFQ
                  </button>
                </div>
              </div>
            ))}
          </div>
          )}

          {/* Visit More Products Button */}
          <div className="text-center">
            <Button
              onClick={() => {
                const categoryUrl = selectedCategory.toLowerCase().replace(/\s+/g, '-').replace(/&/g, '')
                window.location.href = `/${categoryUrl}`
              }}
              className="bg-[#A02222] hover:bg-[#2E1F44] text-white px-12 py-4 rounded-lg font-bold text-lg transition-all transform hover:scale-110 shadow-lg hover:shadow-xl"
            >
              Visit More {selectedCategory} Products
              <ChevronRight className="w-6 h-6 ml-3" />
            </Button>
          </div>
        </div>
      </section>

      {/* Company Overview Section */}
      <section className="py-16 bg-[#F7F7FA]">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <div>
                <h2 className="text-4xl font-bold text-[#A02222] mb-4">SRK BOLT</h2>
                <h1 className="text-3xl font-bold text-[#2E1F44] mb-2">
                  Industrial Fasteners Supplier Serving UAE & GCC Since <span className="text-[#A02222]">2015</span>
                </h1>
              </div>
              
              <div className="space-y-4 text-[rgba(46,31,68,0.85)]">
                <p>
                  Established in 2015, SRK Bolt has grown from a general building-material trading business into a focused UAE-based supplier of industrial fasteners serving customers across the UAE and GCC.
                </p>
                <p>
                  Today, we support requirements across construction and structural steel, oil and petrochemical, automotive, shipbuilding, electrical and switchgear, furniture and general engineering applications with a broad range of standard and specialty fasteners. Our target markets include the UAE, Bahrain, Qatar, Kuwait, Saudi Arabia and Oman, with regional enquiries supported for Iraq and Jordan.
                </p>
                <p>
                  With more than 10 years in business and 5,000+ SKUs in our product range, SRK Bolt connects buyers across the UAE, GCC and selected Middle East markets with reliable fastener options sourced from established manufacturers in India, Europe and the Far East, supported by responsive quotation and supply service.
                </p>
              </div>
            </div>
            
            {/* Right Content - Statistics */}
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-[#A02222] text-white p-8 rounded-[10px] text-center shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)]">
                <div className="text-4xl font-bold mb-2">10+</div>
                <div className="text-sm">Years in Business</div>
              </div>
              <div className="bg-[#1F1F1F] text-white p-8 rounded-[10px] text-center shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)]">
                <div className="text-4xl font-bold mb-2">5k</div>
                <div className="text-sm">SKU's In Stock</div>
              </div>
              <div className="bg-[#1F1F1F] text-white p-8 rounded-[10px] text-center shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)]">
                <div className="text-4xl font-bold mb-2">50k</div>
                <div className="text-sm">Sq.ft Warehouse</div>
              </div>
              <div className="bg-[#A02222] text-white p-8 rounded-[10px] text-center shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)]">
                <div className="text-4xl font-bold mb-2">500+</div>
                <div className="text-sm">Happy Customers</div>
              </div>
              <a href="/certificates" className="block mt-4 group" aria-label="View SRK Metals ISO certificates">
                <div className="overflow-hidden rounded-md bg-white border border-gray-200 shadow-sm transition-shadow group-hover:shadow-lg">
                  <img
                    src="/certificates/srk-metals-iso-accreditation-graphic.png"
                    alt="IAF and EIAC marks with ISO 9001, ISO 14001 and ISO 45001 standards for SRK Metals FZE-LLC"
                    width="1901"
                    height="767"
                    className="w-full h-auto object-contain block"
                    loading="lazy"
                  />
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>

      {children}

      {/* CTA Section */}
      <section className="py-16 bg-[#A02222] text-white">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-4xl mx-auto space-y-8">
            <h2 className="text-4xl font-bold mb-4">
              Need Fasteners for Your Next Project?
            </h2>
            <p className="text-lg text-white/85 max-w-2xl mx-auto">
              Share your required standard, size, grade, finish and quantity with our team. We will help you identify suitable fastener options, confirm availability and prepare a competitive RFQ for your project or bulk order.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center pt-4">
              <Button
                size="lg"
                className="bg-white text-[#A02222] border border-white hover:bg-[#2E1F44] hover:text-white transition-colors duration-300 font-semibold text-lg px-10 py-4 shadow-lg"
              >
                <a href="/contact" className="flex items-center text-inherit">
                  Get Quote
                  <ChevronRight className="w-5 h-5 ml-2" />
                </a>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-[1.5px] border-white text-[#A02222] hover:bg-white hover:text-[#A02222] transition-colors duration-300 font-semibold text-lg px-10 py-4 flex items-center justify-center gap-2"
              >
                <Phone className="w-5 h-5 mr-2" />
                Call Now
              </Button>
            </div>
          </div>
        </div>
      </section>


      {/* RFQ Added Popup */}
      {isRFQPopupOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full text-center">
            <div className="mb-6 flex justify-center">
              <CheckCircle className="w-24 h-24 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Product Added to RFQ!
            </h2>
            <p className="text-gray-600 text-lg mb-2">
              {rfqProductName}
            </p>
            <p className="text-gray-500 text-sm mb-6">
              The product has been added to your RFQ list. You can continue browsing or open the RFQ list to submit your enquiry.
            </p>
            <div className="space-y-3">
              <Button
                onClick={() => setIsRFQPopupOpen(false)}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-2 text-lg font-bold"
              >
                Continue Shopping
              </Button>
              <Button
                onClick={() => window.location.href = '/rfq'}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-2 text-lg font-bold"
              >
                Go to RFQ
              </Button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}

"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Image from "next/image"
import Link from "next/link"
import { Download, WheatIcon as Whatsapp, ChevronLeft, ChevronRight } from "lucide-react"
import { useFeaturedChickBreeds } from "@/hooks/use-featured-chick-breeds"
import { Skeleton } from "@/components/ui/skeleton"
import HomeBannerSection from "@/components/home-banner-section"
import { useState } from "react"
import { AvailabilityBadge } from "@/components/availability-badge"
import { useBreedGallery } from "@/hooks/use-breed-gallery"
import { useBanner } from "@/hooks/use-banner"
import { useUpcomingChickBreeds } from "@/hooks/use-upcoming-chick-breeds"

export default function HomePage() {
  const { featuredBreeds, isLoading, isError } = useFeaturedChickBreeds()
  const { galleryItems, isLoading: galleryLoading, isError: galleryError } = useBreedGallery()
  const { bannerUrl, isLoading: bannerLoading } = useBanner()
  const [currentGalleryPage, setCurrentGalleryPage] = useState(1)
  const itemsPerPage = 6 // Reduced to 6 to match the 2-row look better
  const totalPages = Math.ceil(galleryItems.length / itemsPerPage)

  const startIndex = (currentGalleryPage - 1) * itemsPerPage
  const currentGalleryItems = galleryItems.slice(startIndex, startIndex + itemsPerPage)

  const { upcomingBreeds, isLoading: upcomingLoading, isError: upcomingError } = useUpcomingChickBreeds()

  return (
    <div className="flex flex-col min-h-[100dvh] bg-white text-gray-800">
      {/* Header/Navigation */}
      <header className="container mx-auto px-4 py-4 flex justify-between items-center bg-white text-black">
        <Link href="/" className="text-2xl font-bold text-milais-brown">
          <Image
            src="/images/milais-poultry-logo.png"
            alt="Milais Poultry Pure Breeds Logo - Raising Quality from Day One"
            width={150}
            height={40}
            className="h-auto"
          />
        </Link>
        <nav className="hidden md:flex items-center space-x-6">
          <Link href="/" className="hover:text-milais-orange">
            Home
          </Link>
          <Link href="/catalogue" className="hover:text-milais-orange">
            Catalogue
          </Link>
          <Link href="/dashboard" className="hover:text-milais-orange">
            Dashboard
          </Link>
          {/* Social Icons */}
          <div className="flex space-x-4 ml-6">
            <a
              href="https://www.facebook.com/milaispoultry"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6 text-milais-brown hover:text-milais-orange"
              >
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </a>
            <a href="https://wa.me/263777057838" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
              <Whatsapp className="h-6 w-6 text-milais-brown hover:text-milais-orange" />
            </a>
          </div>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        {bannerLoading ? (
          <section className="relative h-[70vh] flex items-center justify-center text-center text-white bg-gray-300 animate-pulse">
            <div className="absolute inset-0 bg-black bg-opacity-40" />
            <div className="relative z-10 max-w-4xl mx-auto px-4">
              <div className="h-16 bg-white/20 rounded mb-6 animate-pulse"></div>
              <div className="h-8 bg-white/20 rounded mb-8 animate-pulse"></div>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <div className="h-12 w-48 bg-white/20 rounded-full animate-pulse"></div>
                <div className="h-12 w-32 bg-white/20 rounded-full animate-pulse"></div>
              </div>
            </div>
          </section>
        ) : (
          <section
            className="relative h-[70vh] flex items-center justify-center text-center text-white bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url(${bannerUrl})`,
            }}
          >
            <div className="absolute inset-0 bg-black bg-opacity-40" />
            <div className="relative z-10 max-w-4xl mx-auto px-4">
              <h1 className="text-5xl md:text-6xl font-bold mb-6 text-white drop-shadow-lg">
                Milais Poultry Pure Breeds
              </h1>
              <p className="text-xl md:text-2xl mb-8 text-white drop-shadow-md">Raising Quality from Day One</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  asChild
                  size="lg"
                  className="bg-milais-orange hover:bg-milais-orange/90 text-white px-8 py-4 text-lg rounded-full"
                >
                  <Link href="/catalogue">View Our Catalogue</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="border-white text-white hover:bg-white hover:text-milais-brown px-8 py-4 text-lg rounded-full bg-transparent"
                >
                  <a href="tel:+263777057838">Call Us Now</a>
                </Button>
              </div>
            </div>
          </section>
        )}

        {/* About Section */}
        <section className="py-16 px-4 md:px-8 bg-milais-cream">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-4xl font-bold mb-6 text-milais-brown">About Milais Poultry</h2>
                <p className="text-lg text-gray-700 mb-6">
                  At Milais Poultry Pure Breeds, we specialize in providing premium quality day-old chicks and poultry
                  breeds. Our commitment to excellence ensures that every chick we deliver meets the highest standards
                  of health, genetics, and quality.
                </p>
                <p className="text-lg text-gray-700 mb-8">
                  Located in Westgate, we serve poultry farmers across Zimbabwe with pure breeds that are carefully
                  selected for optimal growth, production, and disease resistance.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button
                    asChild
                    className="bg-milais-orange hover:bg-milais-orange/90 text-white px-6 py-3 text-base rounded-full"
                  >
                    <a href="/api/catalogue-download">
                      <Download className="mr-2 h-4 w-4" /> Download Catalogue
                    </a>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="border-milais-orange text-milais-orange hover:bg-milais-orange hover:text-white px-6 py-3 text-base rounded-full bg-transparent"
                  >
                    <a href="https://wa.me/263777057838" target="_blank" rel="noopener noreferrer">
                      <Whatsapp className="mr-2 h-4 w-4" /> WhatsApp Us
                    </a>
                  </Button>
                </div>
              </div>
              <div className="relative">
                <Image
                  src="/images/day-old-chicks.jpeg"
                  alt="Day-old chicks at Milais Poultry"
                  width={600}
                  height={400}
                  className="rounded-lg shadow-lg object-cover w-full h-[400px]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Featured Breeds Section */}
        <section className="py-16 px-4 md:px-8 bg-white">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-12 text-milais-brown">Featured Breeds</h2>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Card key={index} className="shadow-lg">
                    <Skeleton className="h-48 w-full" />
                    <CardHeader>
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                    </CardHeader>
                    <CardContent>
                      <Skeleton className="h-4 w-1/2 mb-2" />
                      <Skeleton className="h-10 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : isError ? (
              <div className="text-center text-red-600">
                <p>Failed to load breeds. Please try again later.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {featuredBreeds?.map((breed) => (
                  <Card key={breed.id} className="border-none shadow-none overflow-hidden bg-transparent">
                    <div className="relative w-full aspect-square bg-gray-200 rounded-lg">
                      <Image
                        src={breed.image || "/placeholder.svg?height=1080&width=1080&text=No Image"}
                        alt={breed.name}
                        fill
                        className="object-cover rounded-lg"
                      />
                      {breed.availability_status && breed.availability_status !== "not_available" && (
                        <div className="absolute top-2 right-2">
                          <AvailabilityBadge
                            status={breed.availability_status}
                            daysUntilReady={breed.days_until_ready}
                          />
                        </div>
                      )}
                    </div>
                    <CardHeader className="px-0 pt-4">
                      <CardTitle className="text-xl font-semibold text-milais-brown">{breed.name}</CardTitle>
                      <CardDescription className="text-gray-600">{breed.short_description}</CardDescription>
                    </CardHeader>
                    <CardContent className="px-0 pb-2">
                      <p className="text-lg font-bold text-milais-orange mb-4">{breed.price}</p>
                      <Button asChild className="w-full bg-milais-orange hover:bg-milais-orange/90 text-white">
                        <Link href={`/breed/${breed.name.toLowerCase().replace(/\s+/g, "-")}`}>Learn More</Link>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            <div className="text-center mt-12">
              <Button
                asChild
                size="lg"
                className="bg-milais-orange hover:bg-milais-orange/90 text-white px-8 py-4 text-lg rounded-full"
              >
                <Link href="/catalogue">View All Breeds</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Upcoming Breeds Section */}
        <section className="py-16 px-4 md:px-8 bg-white">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-12 text-milais-brown">Upcoming Breeds</h2>

            {upcomingLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Card key={index} className="shadow-lg">
                    <Skeleton className="h-32 w-full" />
                    <CardHeader>
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                    </CardHeader>
                  </Card>
                ))}
              </div>
            ) : upcomingError ? (
              <div className="text-center text-gray-600 py-8">
                <p className="text-lg">Unable to load upcoming breeds at the moment.</p>
              </div>
            ) : upcomingBreeds.length === 0 ? (
              <div className="text-center text-gray-600 py-8">
                <p className="text-lg">No upcoming breeds at the moment. Check back soon!</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {upcomingBreeds.map((breed) => (
                  <Card key={breed.id} className="border-none shadow-none overflow-hidden bg-transparent">
                    <div className="relative w-full h-32 bg-gray-200 rounded-lg">
                      <Image
                        src={breed.image || "/placeholder.svg?height=400&width=400&text=No Image"}
                        alt={breed.name}
                        fill
                        className="object-cover rounded-lg"
                      />
                      <div className="absolute top-2 right-2">
                        <AvailabilityBadge
                          status={breed.availability_status}
                          daysUntilReady={breed.days_until_ready}
                          className="text-xs"
                        />
                      </div>
                    </div>
                    <CardHeader className="pb-2 px-0 pt-2">
                      <CardTitle className="text-lg font-semibold text-milais-brown">{breed.name}</CardTitle>
                      <p className="text-sm font-bold text-milais-orange">{breed.price}</p>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </section>

        <HomeBannerSection />

        {/* Gallery Section */}
        <section className="py-16 px-4 md:px-8 bg-milais-cream">
          <div className="max-w-6xl mx-auto">
            {/* Styled Header */}
            <div className="flex items-center gap-4 mb-8">
              <span className="w-8 h-0.5 bg-black inline-block"></span>
              <h2 className="text-3xl font-normal text-black uppercase tracking-wide">GALLERY</h2>
            </div>

            {galleryLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="h-64 bg-gray-200 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : galleryError ? (
              <div className="text-center text-red-600 py-8">
                <p>Failed to load gallery. Please try again later.</p>
              </div>
            ) : galleryItems.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-lg text-gray-600">No breed gallery images available yet.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {currentGalleryItems.map((item) => (
                    <Link
                      key={item.id}
                      href={`/breed-gallery/${item.breed_id}`}
                      className="group relative block h-64 overflow-hidden rounded-lg bg-gray-100 shadow-md hover:shadow-xl transition-all duration-300"
                    >
                      <Image
                        src={item.image_url || "/placeholder.svg"}
                        alt={item.caption || `${item.breed_name} gallery image`}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      {/* Gradient Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-90" />
                      
                      {/* Text Content */}
                      <div className="absolute bottom-0 left-0 p-6 w-full">
                        <h3 className="text-lg font-bold text-white mb-1">{item.breed_name}</h3>
                        {item.caption && (
                          <p className="text-sm text-gray-200 line-clamp-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-2 group-hover:translate-y-0">
                            {item.caption}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex justify-center items-center space-x-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentGalleryPage((prev) => Math.max(prev - 1, 1))}
                      disabled={currentGalleryPage === 1}
                      className="border-milais-orange text-milais-orange hover:bg-milais-orange hover:text-white bg-transparent"
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Previous
                    </Button>
                    <div className="flex space-x-2">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <Button
                          key={page}
                          variant={currentGalleryPage === page ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentGalleryPage(page)}
                          className={
                            currentGalleryPage === page
                              ? "bg-milais-orange hover:bg-milais-orange/90 text-white"
                              : "border-milais-orange text-milais-orange hover:bg-milais-orange hover:text-white bg-transparent"
                          }
                        >
                          {page}
                        </Button>
                      ))}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentGalleryPage((prev) => Math.min(prev + 1, totalPages))}
                      disabled={currentGalleryPage === totalPages}
                      className="border-milais-orange text-milais-orange hover:bg-milais-orange hover:text-white bg-transparent"
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* Contact Section */}
        <section className="py-16 px-4 md:px-8 bg-white">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-bold mb-8 text-milais-brown">Get In Touch</h2>
            <p className="text-lg text-gray-700 mb-8">
              Ready to start your poultry journey? Contact us today for premium quality day-old chicks and expert
              advice.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
              <Card className="p-6">
                <CardHeader>
                  <CardTitle className="text-xl font-semibold text-milais-brown">Contact Numbers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p>
                      <strong>Milais:</strong>{" "}
                      <a href="tel:+263777057838" className="text-milais-orange hover:underline">
                        0777057838
                      </a>
                    </p>
                    <p>
                      <strong>Marlon:</strong>{" "}
                      <a href="tel:+263776190361" className="text-milais-orange hover:underline">
                        0776190361
                      </a>
                    </p>
                  </div>
                </CardContent>
              </Card>
              <Card className="p-6">
                <CardHeader>
                  <CardTitle className="text-xl font-semibold text-milais-brown">Location & Email</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p>
                      <strong>Location:</strong> Westgate
                    </p>
                    <p>
                      <strong>Email:</strong>{" "}
                      <a href="mailto:milaispoultry@gmail.com" className="text-milais-orange hover:underline">
                        milaispoultry@gmail.com
                      </a>
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                asChild
                size="lg"
                className="bg-milais-orange hover:bg-milais-orange/90 text-white px-8 py-4 text-lg rounded-full"
              >
                <a href="https://wa.me/263777057838" target="_blank" rel="noopener noreferrer">
                  <Whatsapp className="mr-2 h-5 w-5" /> WhatsApp Us
                </a>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-milais-orange text-milais-orange hover:bg-milais-orange hover:text-white px-8 py-4 text-lg rounded-full bg-transparent"
              >
                <a href="tel:+263777057838">Call Now</a>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white text-gray-600 py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center md:text-left">
            {/* Logo and Slogan */}
            <div className="flex flex-col items-center md:items-start">
              <Image
                src="/images/milais-poultry-logo.png"
                alt="Milais Poultry Pure Breeds Logo - Raising Quality from Day One"
                width={180}
                height={45}
                className="h-auto mb-2"
              />
              <p className="text-sm text-gray-500">Raising Quality from Day One</p>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-black">Quick Links</h3>
              <ul className="space-y-2 text-gray-600 text-sm">
                <li>
                  <Link href="/" className="hover:text-milais-orange transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/catalogue" className="hover:text-milais-orange transition-colors">
                    Catalogue
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-milais-orange transition-colors">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-milais-orange transition-colors">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-milais-orange transition-colors">
                    Dashboard
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-black">Contact Info</h3>
              <ul className="space-y-2 text-gray-600 text-sm">
                <li>
                  <a href="tel:+263777057838" className="hover:text-milais-orange transition-colors">
                    Milais: 0777057838
                  </a>
                </li>
                <li>
                  <a href="tel:+263776190361" className="hover:text-milais-orange transition-colors">
                    Marlon: 0776190361
                  </a>
                </li>
                <li>
                  <a href="mailto:milaispoultry@gmail.com" className="hover:text-milais-orange transition-colors">
                    milaispoultry@gmail.com
                  </a>
                </li>
                <li>Location: Westgate</li>
              </ul>
            </div>

            {/* Catalogue Download */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-black">Catalogue</h3>
              <Button
                asChild
                className="bg-milais-orange hover:bg-milais-orange/90 text-white px-6 py-3 text-base rounded-full"
              >
                <a href="/api/catalogue-download">
                  <Download className="mr-2 h-4 w-4" /> Download Full Catalogue
                </a>
              </Button>
            </div>
          </div>

          <hr className="border-gray-300 my-8" />

          {/* Social Icons and Copyright */}
          <div className="flex flex-col items-center space-y-6">
            <div className="flex space-x-4">
              <a
                href="https://www.facebook.com/milaispoultry"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-400 text-gray-600 hover:border-milais-orange hover:text-milais-orange transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href="https://wa.me/263777057838"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-400 text-gray-600 hover:border-milais-orange hover:text-milais-orange transition-colors"
              >
                <Whatsapp className="h-5 w-5" />
              </a>
            </div>
            <p className="text-sm text-gray-500">
              &copy; {new Date().getFullYear()} Milais Poultry. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
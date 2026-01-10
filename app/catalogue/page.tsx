"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Image from "next/image"
import Link from "next/link"
import { useChickBreeds } from "@/hooks/use-chick-breeds"
import { Download, PhoneIcon as Whatsapp } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { AvailabilityBadge } from "@/components/availability-badge"

export default function CataloguePage() {
  const { chickBreeds, isLoading, isError } = useChickBreeds()

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4">
        <h1 className="text-4xl font-bold mb-8 text-milais-brown">Shop</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto w-full">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="flex flex-col items-center text-center border-none shadow-none bg-transparent">
              <Skeleton className="rounded-lg mb-4 w-full aspect-square" />
              <CardHeader className="w-full px-0">
                <Skeleton className="h-6 w-3/4 mx-auto mb-2" />
              </CardHeader>
              <CardContent className="w-full px-0">
                <Skeleton className="h-4 w-full mb-4" />
                <Skeleton className="h-10 w-24 mx-auto" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4 text-red-600">
        <h1 className="text-4xl font-bold mb-8 text-milais-brown">Error Loading Shop</h1>
        <p>There was an error fetching the chick breeds. Please try again later.</p>
      </div>
    )
  }

  if (!chickBreeds || chickBreeds.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4">
        <h1 className="text-4xl font-bold mb-8 text-milais-brown">Shop</h1>
        <p className="text-lg text-gray-700">No chick breeds found at the moment. Please check back later!</p>
      </div>
    )
  }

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
            Shop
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

      <main className="flex-1 py-12 px-4 md:px-8 bg-milais-cream">
        <h1 className="text-4xl font-bold text-center mb-10 text-milais-brown">Shop</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {chickBreeds.map((breed) => (
            <Card
              key={breed.id}
              className="flex flex-col items-center text-center border-none shadow-none bg-transparent"
            >
              <div className="relative w-full aspect-square mb-4 bg-gray-200 rounded-lg overflow-hidden">
                <Image
                  src={breed.image || "/placeholder.svg?height=1080&width=1080&text=No Image"}
                  alt={breed.name}
                  fill
                  className="object-cover transition-transform hover:scale-105 duration-300"
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                />
                {breed.availability_status && breed.availability_status !== "not_available" && (
                  <div className="absolute top-2 right-2">
                    <AvailabilityBadge status={breed.availability_status} daysUntilReady={breed.days_until_ready} />
                  </div>
                )}
              </div>
              <CardHeader className="p-0 mb-2">
                <CardTitle className="text-2xl font-semibold text-milais-brown">{breed.name}</CardTitle>
              </CardHeader>
              <CardContent className="p-0 w-full">
                <p className="text-gray-700 mb-4 line-clamp-2">{breed.short_description}</p>
                <p className="text-lg font-bold text-milais-orange mb-4">{breed.price}</p>
                <div className="flex flex-col sm:flex-row gap-2 justify-center">
                  <Link href={`/breed/${breed.name.toLowerCase().replace(/\s+/g, "-")}`} passHref>
                    <Button
                      variant="outline"
                      className="border-milais-orange text-milais-orange hover:bg-milais-orange hover:text-white bg-transparent"
                    >
                      Learn More
                    </Button>
                  </Link>
                  <Link href={`/breed-gallery/${breed.id}`} passHref>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-milais-brown text-milais-brown hover:bg-milais-brown hover:text-white bg-transparent"
                    >
                      View Pictures
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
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
                    Shop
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
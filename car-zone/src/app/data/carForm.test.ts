import { describe, expect, it } from "vitest";
import {
  createCarFormValuesFromCar,
  parseListInput,
  serializeCarFormValues,
  validateCarFormValues,
} from "./carForm";

describe("carForm helpers", () => {
  it("parses textarea lists into trimmed arrays", () => {
    expect(parseListInput(" Sunroof \n\n Heated seats \n")).toEqual([
      "Sunroof",
      "Heated seats",
    ]);
  });

  it("maps an existing car into editable form values", () => {
    expect(
      createCarFormValuesFromCar({
        id: "car-1",
        brand: { id: "brand-1", name: "BMW" },
        model: "X5",
        year: 2024,
        price: 85000,
        bodyType: { id: "body-1", name: "SUV" },
        fuelType: { id: "fuel-1", name: "Hybrid" },
        transmission: { id: "trans-1", name: "Automatic" },
        mileage: "25 MPG",
        engine: "3.0L",
        seating: 5,
        image: "https://example.com/main.jpg",
        images: ["https://example.com/1.jpg", "https://example.com/2.jpg"],
        features: ["Panoramic Roof", "Adaptive Cruise Control"],
        description: "Luxury SUV",
      }),
    ).toMatchObject({
      brand: "brand-1",
      bodyType: "body-1",
      fuelType: "fuel-1",
      transmission: "trans-1",
      images: "https://example.com/1.jpg\nhttps://example.com/2.jpg",
      features: "Panoramic Roof\nAdaptive Cruise Control",
    });
  });

  it("validates the required form fields", () => {
    expect(
      validateCarFormValues({
        brand: "",
        model: "",
        year: "1899",
        price: "-5",
        bodyType: "",
        fuelType: "",
        transmission: "",
        mileage: "",
        engine: "",
        seating: "0",
        image: "",
        images: "",
        features: "",
        description: "",
      }),
    ).toMatchObject({
      brand: "Brand is required.",
      model: "Model is required.",
      year: "Year must be 1900 or later.",
      price: "Price must be a positive number.",
      bodyType: "Body type is required.",
      fuelType: "Fuel type is required.",
      transmission: "Transmission is required.",
      mileage: "Mileage is required.",
      engine: "Engine is required.",
      seating: "Seating must be at least 1.",
      image: "Main image URL is required.",
      description: "Description is required.",
    });
  });

  it("rejects a zero price", () => {
    expect(
      validateCarFormValues({
        brand: "brand-1",
        model: "X5",
        year: "2024",
        price: "0",
        bodyType: "body-1",
        fuelType: "fuel-1",
        transmission: "trans-1",
        mileage: "25 MPG",
        engine: "3.0L",
        seating: "5",
        image: "https://example.com/main.jpg",
        images: "",
        features: "",
        description: "Luxury SUV",
      }).price,
    ).toBe("Price must be a positive number.");
  });

  it("serializes form values into the API payload", () => {
    expect(
      serializeCarFormValues({
        brand: "brand-1",
        model: " X5 ",
        year: "2024",
        price: "85000",
        bodyType: "body-1",
        fuelType: "fuel-1",
        transmission: "trans-1",
        mileage: " 25 MPG ",
        engine: " 3.0L Turbo ",
        seating: "5",
        image: " https://example.com/main.jpg ",
        images: "https://example.com/1.jpg\nhttps://example.com/2.jpg",
        features: "Panoramic Roof\nAdaptive Cruise Control",
        description: " Luxury SUV ",
      }),
    ).toEqual({
      brand: "brand-1",
      model: "X5",
      year: 2024,
      price: 85000,
      bodyType: "body-1",
      fuelType: "fuel-1",
      transmission: "trans-1",
      mileage: "25 MPG",
      engine: "3.0L Turbo",
      seating: 5,
      image: "https://example.com/main.jpg",
      images: ["https://example.com/1.jpg", "https://example.com/2.jpg"],
      features: ["Panoramic Roof", "Adaptive Cruise Control"],
      description: "Luxury SUV",
    });
  });
});

declare module '*&as=picture' {
  const picture: {
    img: { src: string }
    sources: Record<string, string>
  }
  export default picture
}

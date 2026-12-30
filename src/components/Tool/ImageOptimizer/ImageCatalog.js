import ImageCard from "./ImageCard";

export default function ImageCatalog({ images, selectedImageId, styles, ...actions }) {
  return (
    <section className={styles.catalog} aria-label="Imágenes cargadas">
      <h2>Imágenes ({images.length})</h2>
      <div className={styles.list}>
        {images.map(image => (
          <ImageCard key={image.id} image={image} isActive={image.id === selectedImageId} styles={styles} {...actions} />
        ))}
      </div>
    </section>
  );
}

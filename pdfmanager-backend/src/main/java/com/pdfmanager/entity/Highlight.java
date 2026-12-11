package com.pdfmanager.entity;

// Import LocalDateTime to store the highlight creation date and time
import java.time.LocalDateTime;

// Import JPA annotations for entity mapping and database relationships
import jakarta.persistence.*;

// Import Map and List to store highlight rectangle coordinates
import java.util.Map;
import java.util.List;

// Import Hibernate annotations to support JSON data storage
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

// Marks this class as a JPA entity mapped to a database table
@Entity

// Specifies the database table name as "highlights"
@Table(name = "highlights")
public class Highlight {

    // Primary key of the highlight table
    // Automatically generates a unique ID using database identity generation
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Stores the selected text from the PDF
    // TEXT allows longer content, and nullable = false makes this field mandatory
    @Column(columnDefinition = "TEXT", nullable = false)
    private String selectedText;

    // Stores the highlight color
    // Default color is yellow
    private String color = "#FFFF00";

    // Stores the PDF page number where the highlight is located
    private Integer pageNumber;

    // Stores the starting character position of the selected text
    private Integer startOffset;

    // Stores the ending character position of the selected text
    private Integer endOffset;

    // Stores the date and time when the highlight is created
    // Initializes automatically with the current date and time
    private LocalDateTime createdAt = LocalDateTime.now();

    // Defines a many-to-one relationship between Highlight and PdfDocument
    // Multiple highlights can belong to one PDF document
    // LAZY loading fetches document details only when required
    @ManyToOne(fetch = FetchType.LAZY)

    // Creates a foreign key column named document_id
    // nullable = false means every highlight must belong to a document
    @JoinColumn(name = "document_id", nullable = false)
    private PdfDocument document;

    // Default constructor required by JPA
    public Highlight() {
    }

    // Returns the unique highlight ID
    public Long getId() {
        return id;
    }

    // Sets the highlight ID
    public void setId(Long id) {
        this.id = id;
    }

    // Returns the selected PDF text
    public String getSelectedText() {
        return selectedText;
    }

    // Sets the selected PDF text
    public void setSelectedText(String selectedText) {
        this.selectedText = selectedText;
    }

    // Returns the highlight color
    public String getColor() {
        return color;
    }

    // Updates the highlight color
    public void setColor(String color) {
        this.color = color;
    }

    // Returns the PDF page number
    public Integer getPageNumber() {
        return pageNumber;
    }

    // Sets the PDF page number
    public void setPageNumber(Integer pageNumber) {
        this.pageNumber = pageNumber;
    }

    // Returns the starting character offset
    public Integer getStartOffset() {
        return startOffset;
    }

    // Sets the starting character offset
    public void setStartOffset(Integer startOffset) {
        this.startOffset = startOffset;
    }

    // Returns the ending character offset
    public Integer getEndOffset() {
        return endOffset;
    }

    // Sets the ending character offset
    public void setEndOffset(Integer endOffset) {
        this.endOffset = endOffset;
    }

    // Returns the highlight creation date and time
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    // Updates the highlight creation date and time
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    // Returns the associated PDF document
    public PdfDocument getDocument() {
        return document;
    }

    // Sets the associated PDF document
    public void setDocument(PdfDocument document) {
        this.document = document;
    }

    // Specifies that the rects field should be stored as JSON in the database
    @JdbcTypeCode(SqlTypes.JSON)

    // Maps the field to a database column with JSON data type
    @Column(columnDefinition = "JSON")

    // Stores the rectangular coordinates of the highlighted PDF text
    // Each rectangle contains coordinate values represented as Double
    private List<Map<String, Double>> rects;

    // Returns the list of highlight rectangle coordinates
    public List<Map<String, Double>> getRects() {
        return rects;
    }

    // Sets the highlight rectangle coordinates
    public void setRects(List<Map<String, Double>> rects) {
        this.rects = rects;
    }
}
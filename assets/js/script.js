class Book {
    #id;
    #title;
    #author;
    #category;
    #isAvailable;
    constructor(id, title, author, category, isAvailable) {
        this.#id = id;
        this.#title = title;
        this.#author = author;
        this.#category = category;
        this.#isAvailable = isAvailable;
    }

    getData() {
        return {
            id: this.#id,
            title: this.#title,
            author: this.#author,
            category: this.#category,
            isAvailable: this.#isAvailable
        };
    }

    getId() {
        return this.#id;
    }
    getTitle() {
        return this.#title;
    }
    getAuthor() {
        return this.#author;
    }
    getCategory() {
        return this.#category;
    }
    getIsAvailable() {
        return this.#isAvailable;
    }
    toggleAvailability() {
        this.#isAvailable = !this.#isAvailable;
    }

    getHTML() {
        return `
            <h3>${this.getTitle()}</h3>
            <p>Author: ${this.getAuthor()}</p>
            <p>Category: ${this.getCategory()}</p>
            <p>Status: ${this.getIsAvailable() ? 'Available' : 'Not Available'}</p>
        `;
    }
}

class ReferenceBook extends Book {
    #locationCode;
    constructor(id, title, author, category, isAvailable, locationCode) {
        super(id, title, author, category, isAvailable);
        this.#locationCode = locationCode;
    }

    getLocationCode() {
        return this.#locationCode;
    }

    getHTML() {
        const parentHTML = super.getHTML();
        return `${parentHTML}<p>Location: ${this.getLocationCode()}</p>`;
    }
}

class Library {
    #books;
    constructor() {
        this.#books = [];
    }
    getBooks() {
        return this.#books;
    }
    addBook(book) {
        this.#books.push(book);
        this.saveBooks();
    }
    removeBook(bookId) {
        this.#books = this.#books.filter(book => book.getId() !== bookId);
        this.saveBooks();
    }
    searchBooks(searchItem) {
        const item = searchItem.toUpperCase();
        return this.#books.filter(book =>
            book.getTitle().toUpperCase().includes(item) ||
            book.getAuthor().toUpperCase().includes(item)
        );
    }
    filterByCategory(category) {
        return this.#books.filter(book => book.getCategory() === category);
    }
    toggleAvailability(bookId) {
        const book = this.#books.find(book => book.getId() === bookId);
        if (book) {
            book.toggleAvailability();
            this.saveBooks();
        }
    }
    getUniqueCategories() {
        const categories = this.#books.map(book => book.getCategory());
        return [...new Set(categories)];
    }
    saveBooks() {
        const booksData = this.#books.map(book => {
            const data = book.getData();
            if (book instanceof ReferenceBook) {
                data.locationCode = book.getLocationCode();
            }
            return data;
        });
        localStorage.setItem('books', JSON.stringify(booksData));
    }
    loadBooks() {
        const storedBooks = localStorage.getItem('books');
        if (storedBooks) {
            const booksData = JSON.parse(storedBooks);
            this.#books = booksData.map(bookData => {
                if (bookData.locationCode) {
                    return new ReferenceBook(bookData.id, bookData.title, bookData.author, bookData.category, bookData.isAvailable, bookData.locationCode);
                } else {
                    return new Book(bookData.id, bookData.title, bookData.author, bookData.category, bookData.isAvailable);
                }
            });
        }
    }
}

const library = new Library();
library.loadBooks();

if (library.getBooks().length === 0) {
    library.addBook(new Book(1, "The Great Gatsby", "F. Scott Fitzgerald", "Fiction", true));
    library.addBook(new Book(2, "To Kill a Mockingbird", "Harper Lee", "Fiction", true));
    library.addBook(new Book(3, "1984", "George Orwell", "Dystopian", false));
    library.addBook(new Book(4, "A Brief History of Time", "Stephen Hawking", "Science", true));
    library.addBook(new Book(5, "The Art of War", "Sun Tzu", "Philosophy", false));
    library.addBook(new Book(6, "The Catcher in the Rye", "J.D. Salinger", "Fiction", true));
    library.addBook(new Book(7, "The Hobbit", "J.R.R. Tolkien", "Fantasy", true));
    library.addBook(new Book(8, "Pride and Prejudice", "Jane Austen", "Romance", false));
    library.addBook(new Book(9, "The Alchemist", "Paulo Coelho", "Fiction", true));
    library.addBook(new Book(10, "The Da Vinci Code", "Dan Brown", "Thriller", true));
    library.addBook(new ReferenceBook(11, "Encyclopedia Britannica", "Various", "Reference", true, "REF-001"));
}

const booksContainer = document.querySelector('.books-container');

function displayBooks(books) {
    booksContainer.innerHTML = '';
    books.forEach(book => {
        const bookDiv = document.createElement('div');
        bookDiv.className = 'book';
        bookDiv.innerHTML = book.getHTML();

        const buttonsHTML = `
            <button class="toggle-availability" data-id="${book.getId()}">
                ${book.getIsAvailable() ? 'Mark as Not Available' : 'Mark as Available'}
            </button>
            <button class="remove-book" data-id="${book.getId()}">Remove Book</button>
        `;
        bookDiv.innerHTML += buttonsHTML;
        booksContainer.appendChild(bookDiv);
    });
    renderCategoryFilter();
}

const renderCategoryFilter = () => {
    const filterCategorySelect = document.getElementById('filter-category');
    filterCategorySelect.innerHTML = '<option value="">All Categories</option>';
    const uniqueCategories = library.getUniqueCategories();
    uniqueCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        filterCategorySelect.appendChild(option);
    });
};

booksContainer.addEventListener('click', (e) => {
    const target = e.target;
    if (target.classList.contains('toggle-availability')) {
        const bookId = parseInt(target.getAttribute('data-id'));
        library.toggleAvailability(bookId);
        displayBooks(library.getBooks());
    } else if (target.classList.contains('remove-book')) {
        const bookId = parseInt(target.getAttribute('data-id'));
        library.removeBook(bookId);
        displayBooks(library.getBooks());
    }
});

const searchBox = document.getElementById('search-box');
searchBox.addEventListener('submit', (e) => {
    e.preventDefault();
    const searchInput = document.getElementById('search-input').value;
    const results = library.searchBooks(searchInput);
    displayBooks(results);
});

const addBookForm = document.getElementById('add-book');
addBookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('title').value;
    const author = document.getElementById('author').value;
    const category = document.getElementById('category').value;
    const isAvailable = document.getElementById('isAvailable').value === "true";
    const newBook = new Book(Date.now(), title, author, category, isAvailable);
    library.addBook(newBook);
    displayBooks(library.getBooks());
    addBookForm.reset();
});

const filterCategorySelect = document.getElementById('filter-category');
filterCategorySelect.addEventListener('change', (e) => {
    const category = e.target.value;
    if (category == "") {
        displayBooks(library.getBooks());
        console.log('All categories selected');
    } else {
        const filteredBooks = library.filterByCategory(category);
        displayBooks(filteredBooks);
    }
});

displayBooks(library.getBooks());
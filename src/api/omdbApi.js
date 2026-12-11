const OMDB_BASE_URL = 'https://www.omdbapi.com/';

// Simple in-memory LRU-style cache to optimize repeated searches & detail views
const searchCache = new Map();
const detailCache = new Map();

export const DEMO_MOVIES = [
  {
    imdbID: 'tt1375666',
    Title: 'Inception',
    Year: '2010',
    Type: 'movie',
    Poster: 'https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg',
    Rated: 'PG-13',
    Released: '16 Jul 2010',
    Runtime: '148 min',
    Genre: 'Action, Adventure, Sci-Fi',
    Director: 'Christopher Nolan',
    Writer: 'Christopher Nolan',
    Actors: 'Leonardo DiCaprio, Joseph Gordon-Levitt, Elliot Page',
    Plot: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O., but his tragic past may doom the project and his team to disaster.',
    Language: 'English, Japanese, French',
    Country: 'United States, United Kingdom',
    Awards: 'Won 4 Oscars. 159 wins & 220 nominations total',
    BoxOffice: '$292,587,330',
    imdbRating: '8.8',
    imdbVotes: '2,600,000',
    Metascore: '74',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '8.8/10' },
      { Source: 'Rotten Tomatoes', Value: '87%' },
      { Source: 'Metacritic', Value: '74/100' },
    ],
  },
  {
    imdbID: 'tt0816692',
    Title: 'Interstellar',
    Year: '2014',
    Type: 'movie',
    Poster: 'https://m.media-amazon.com/images/M/MV5BZjdkOTU3MDktN2IxOS00OGEyLWFmMjktY2FiMmZkNWIyODZiXkEyXkFqcGdeQXVyMTMxODk2OTU@._V1_SX300.jpg',
    Rated: 'PG-13',
    Released: '07 Nov 2014',
    Runtime: '169 min',
    Genre: 'Adventure, Drama, Sci-Fi',
    Director: 'Christopher Nolan',
    Writer: 'Jonathan Nolan, Christopher Nolan',
    Actors: 'Matthew McConaughey, Anne Hathaway, Jessica Chastain',
    Plot: 'When Earth becomes uninhabitable in the future, a farmer and ex-NASA pilot, Joseph Cooper, is tasked to pilot a spacecraft, along with a team of researchers, to find a new planet for humans.',
    Language: 'English',
    Country: 'United States, United Kingdom, Canada',
    Awards: 'Won 1 Oscar. 44 wins & 148 nominations total',
    BoxOffice: '$188,020,017',
    imdbRating: '8.7',
    imdbVotes: '2,200,000',
    Metascore: '74',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '8.7/10' },
      { Source: 'Rotten Tomatoes', Value: '73%' },
      { Source: 'Metacritic', Value: '74/100' },
    ],
  },
  {
    imdbID: 'tt0468569',
    Title: 'The Dark Knight',
    Year: '2008',
    Type: 'movie',
    Poster: 'https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX300.jpg',
    Rated: 'PG-13',
    Released: '18 Jul 2008',
    Runtime: '152 min',
    Genre: 'Action, Crime, Drama',
    Director: 'Christopher Nolan',
    Writer: 'Jonathan Nolan, Christopher Nolan, David S. Goyer',
    Actors: 'Christian Bale, Heath Ledger, Aaron Eckhart',
    Plot: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman, James Gordon and Harvey Dent must work together to put an end to the madness.',
    Language: 'English, Mandarin',
    Country: 'United States, United Kingdom',
    Awards: 'Won 2 Oscars. 164 wins & 164 nominations total',
    BoxOffice: '$534,987,076',
    imdbRating: '9.0',
    imdbVotes: '2,900,000',
    Metascore: '84',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '9.0/10' },
      { Source: 'Rotten Tomatoes', Value: '94%' },
      { Source: 'Metacritic', Value: '84/100' },
    ],
  },
  {
    imdbID: 'tt4154796',
    Title: 'Avengers: Endgame',
    Year: '2019',
    Type: 'movie',
    Poster: 'https://m.media-amazon.com/images/M/MV5BMTc5MDE2ODcwNV5BMl5BanBnXkFtZTgwMzI2NzQ2NzM@._V1_SX300.jpg',
    Rated: 'PG-13',
    Released: '26 Apr 2019',
    Runtime: '181 min',
    Genre: 'Action, Adventure, Drama',
    Director: 'Anthony Russo, Joe Russo',
    Writer: 'Christopher Markus, Stephen McFeely, Stan Lee',
    Actors: 'Robert Downey Jr., Chris Evans, Mark Ruffalo',
    Plot: 'After the devastating events of Avengers: Infinity War, the universe is in ruins. With the help of remaining allies, the Avengers assemble once more in order to reverse Thanos actions and restore balance to the universe.',
    Language: 'English, Japanese, Xhosa, German',
    Country: 'United States',
    Awards: 'Nominated for 1 Oscar. 70 wins & 133 nominations total',
    BoxOffice: '$858,373,000',
    imdbRating: '8.4',
    imdbVotes: '1,300,000',
    Metascore: '78',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '8.4/10' },
      { Source: 'Rotten Tomatoes', Value: '94%' },
      { Source: 'Metacritic', Value: '78/100' },
    ],
  },
  {
    imdbID: 'tt6751668',
    Title: 'Parasite',
    Year: '2019',
    Type: 'movie',
    Poster: 'https://m.media-amazon.com/images/M/MV5BYWZjMjk3ZTItODQ2ZC00NTY5LWE0ZDYtZTI3MjcwN2Q5NTVkXkEyXkFqcGdeQXVyODk4OTc3MTY@._V1_SX300.jpg',
    Rated: 'R',
    Released: '08 Nov 2019',
    Runtime: '132 min',
    Genre: 'Drama, Thriller',
    Director: 'Bong Joon Ho',
    Writer: 'Bong Joon Ho, Han Jin-won',
    Actors: 'Song Kang-ho, Lee Sun-kyun, Cho Yeo-jeong',
    Plot: 'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.',
    Language: 'Korean, English',
    Country: 'South Korea',
    Awards: 'Won 4 Oscars. 309 wins & 266 nominations total',
    BoxOffice: '$53,369,749',
    imdbRating: '8.5',
    imdbVotes: '990,000',
    Metascore: '96',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '8.5/10' },
      { Source: 'Rotten Tomatoes', Value: '99%' },
      { Source: 'Metacritic', Value: '96/100' },
    ],
  },
  {
    imdbID: 'tt0903747',
    Title: 'Breaking Bad',
    Year: '2008–2013',
    Type: 'series',
    Poster: 'https://m.media-amazon.com/images/M/MV5BYmQ4YWMxYjUtNjZmYi00MDQ1LWFjMjMtNjA5ZDdiYjdiODU5XkEyXkFqcGdeQXVyMTMzNDExODE5._V1_SX300.jpg',
    Rated: 'TV-MA',
    Released: '20 Jan 2008',
    Runtime: '49 min',
    Genre: 'Crime, Drama, Thriller',
    Director: 'Vince Gilligan',
    Writer: 'Vince Gilligan',
    Actors: 'Bryan Cranston, Aaron Paul, Anna Gunn',
    Plot: 'A chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine with a former student to secure his family future.',
    Language: 'English, Spanish',
    Country: 'United States',
    Awards: 'Won 16 Primetime Emmys. 169 wins & 269 nominations total',
    BoxOffice: 'N/A',
    imdbRating: '9.5',
    imdbVotes: '2,200,000',
    Metascore: '87',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '9.5/10' },
      { Source: 'Rotten Tomatoes', Value: '96%' },
      { Source: 'Metacritic', Value: '87/100' },
    ],
  },
];

export async function searchMovies({ query, page = 1, type = '', year = '', apiKey, demoMode = false, signal }) {
  const cleanQuery = query.trim();
  if (!cleanQuery) {
    return { results: [], totalResults: 0 };
  }

  if (demoMode) {
    const filtered = DEMO_MOVIES.filter((m) => {
      const matchesTitle =
        m.Title.toLowerCase().includes(cleanQuery.toLowerCase()) ||
        m.Genre.toLowerCase().includes(cleanQuery.toLowerCase()) ||
        m.Director.toLowerCase().includes(cleanQuery.toLowerCase());
      const matchesType = !type || m.Type === type;
      const matchesYear = !year || m.Year.includes(year);
      return matchesTitle && matchesType && matchesYear;
    });
    return { results: filtered, totalResults: filtered.length, isDemo: true };
  }

  if (!apiKey || !apiKey.trim()) {
    throw new Error('NO_API_KEY');
  }

  const cacheKey = `${apiKey}|${cleanQuery.toLowerCase()}|${page}|${type}|${year}`;
  if (searchCache.has(cacheKey)) {
    return searchCache.get(cacheKey);
  }

  const params = new URLSearchParams({
    apikey: apiKey.trim(),
    s: cleanQuery,
    page: String(page),
  });
  if (type) params.set('type', type);
  if (year.trim()) params.set('y', year.trim());

  const res = await fetch(`${OMDB_BASE_URL}?${params.toString()}`, { signal });
  if (!res.ok) {
    throw new Error(`HTTP error ${res.status}`);
  }
  const data = await res.json();

  if (data.Response === 'False') {
    if (data.Error === 'Movie not found!' || data.Error === 'Too many results.') {
      return { results: [], totalResults: 0, message: data.Error };
    }
    throw new Error(data.Error || 'OMDb request failed.');
  }

  const result = {
    results: data.Search || [],
    totalResults: Number(data.totalResults) || 0,
  };
  searchCache.set(cacheKey, result);
  return result;
}

export async function fetchMovieDetails({ imdbID, apiKey, demoMode = false, signal }) {
  if (demoMode) {
    const found = DEMO_MOVIES.find((m) => m.imdbID === imdbID);
    if (found) return found;
    throw new Error('Movie not found in demo dataset.');
  }

  if (!apiKey || !apiKey.trim()) {
    throw new Error('NO_API_KEY');
  }

  const cacheKey = `${apiKey}|${imdbID}`;
  if (detailCache.has(cacheKey)) {
    return detailCache.get(cacheKey);
  }

  const params = new URLSearchParams({
    apikey: apiKey.trim(),
    i: imdbID,
    plot: 'full',
  });

  const res = await fetch(`${OMDB_BASE_URL}?${params.toString()}`, { signal });
  if (!res.ok) {
    throw new Error(`HTTP error ${res.status}`);
  }
  const data = await res.json();
  if (data.Response === 'False') {
    throw new Error(data.Error || 'Failed to load movie details.');
  }

  detailCache.set(cacheKey, data);
  return data;
}

// The question bank: the admin's "🎲 Random quiz" picks questions from here.
//
// This file is NOT in public/, so browsers can't download it: otherwise a
// sneaky player could open it on their phone and look up every answer.
//
// Each quiz question is written as:
//   [difficulty, question, RIGHT answer, wrong, wrong, wrong]
// difficulty: 'e' = easy, 'm' = medium, 'h' = hard (but doable).
// The right answer is always written first (easy to check); makeRandomQuiz
// shuffles the answers so the right one lands on a random letter.

const fs = require('fs');
const path = require('path');
const { FLAGS } = require('./flags');
const { outlinePicture } = require('./country-shapes');
const { COUNT_BANK } = require('./count-puzzles');

const QUIZ_BANK = {
  'Christmas': [
    ['e', 'Which reindeer has a red nose?', 'Rudolph', 'Dasher', 'Comet', 'Blitzen'],
    ['e', 'What does Santa traditionally say?', 'Ho ho ho!', 'Ha ha ha!', 'Hee hee hee!', 'Yo yo yo!'],
    ['e', 'Which film\'s main character is Kevin McCallister?', 'Home Alone', 'Elf', 'The Grinch', 'Jingle All the Way'],
    ['e', 'In "Home Alone", where does Kevin\'s family fly to?', 'Paris', 'London', 'Rome', 'Florida'],
    ['e', 'In "Home Alone 2", in which city is Kevin lost?', 'New York', 'Chicago', 'Miami', 'Los Angeles'],
    ['e', 'What are you supposed to do under the mistletoe?', 'Kiss', 'Sing', 'Dance', 'Make a wish'],
    ['e', 'Which singer is called the "Queen of Christmas"?', 'Mariah Carey', 'Celine Dion', 'Whitney Houston', 'Cher'],
    ['e', 'What do children traditionally leave out for Santa in the US?', 'Milk and cookies', 'Tea and toast', 'Beer and chips', 'Juice and cake'],
    ['e', 'Frosty the …?', 'Snowman', 'Reindeer', 'Elf', 'Penguin'],
    ['e', 'How many days of Christmas are there in the famous song?', '12', '10', '7', '24'],
    ['e', 'Which film is about Buddy, a human raised by elves?', 'Elf', 'The Santa Clause', 'Bad Santa', 'The Holiday'],
    ['e', 'Which actor plays Buddy in "Elf"?', 'Will Ferrell', 'Jack Black', 'Adam Sandler', 'Ben Stiller'],
    ['e', 'In "Elf", which city does Buddy travel to?', 'New York', 'Chicago', 'Boston', 'Los Angeles'],
    ['e', 'Who wrote "A Christmas Carol"?', 'Charles Dickens', 'Mark Twain', 'Jane Austen', 'Oscar Wilde'],
    ['e', 'In "A Christmas Carol", what is Scrooge\'s first name?', 'Ebenezer', 'Jacob', 'Bob', 'Fred'],
    ['e', 'How many ghosts visit Scrooge after Marley?', '3', '2', '4', '5'],
    ['e', 'What is the name of the Grinch\'s dog?', 'Max', 'Buddy', 'Rex', 'Charlie'],
    ['e', 'Who played the Grinch in the 2000 live-action film?', 'Jim Carrey', 'Robin Williams', 'Eddie Murphy', 'Mike Myers'],
    ['e', 'Which day is Boxing Day?', '26 December', '24 December', '31 December', '6 January'],
    ['e', 'Which red-and-white striped sweet is shaped like a hook?', 'Candy cane', 'Lollipop', 'Toffee', 'Marshmallow'],
    ['e', 'What do children hang up for Santa to fill with presents?', 'A stocking', 'A hat', 'A glove', 'A scarf'],
    ['e', 'What is the name of the snowman in "Frozen"?', 'Olaf', 'Sven', 'Kristoff', 'Hans'],
    ['e', 'What kind of animal is Sven in "Frozen"?', 'Reindeer', 'Horse', 'Moose', 'Dog'],
    ['e', 'Which Christmas story was written by Dr. Seuss?', 'How the Grinch Stole Christmas!', 'The Polar Express', 'A Christmas Carol', 'The Nutcracker'],
    ['e', '"Last Christmas I gave you my heart, but the very next day you …"', 'gave it away', 'threw it away', 'broke it in two', 'sold it online'],
    ['e', 'What is Glühwein?', 'Hot mulled wine', 'Ginger beer', 'Apple cider', 'Christmas cake'],
    ['e', 'Besides milk, what is the main ingredient of eggnog?', 'Eggs', 'Bananas', 'Chocolate', 'Coffee'],
    ['e', 'In "The Twelve Days of Christmas", what is given on the first day?', 'A partridge in a pear tree', 'Two turtle doves', 'Five gold rings', 'A golden goose'],
    ['e', 'Which Canadian singer "defrosts" every year for Christmas, according to the memes?', 'Michael Bublé', 'Justin Bieber', 'Drake', 'The Weeknd'],
    ['e', 'Which of these is one of Santa\'s reindeer?', 'Prancer', 'Sparkle', 'Twinkle', 'Frosty'],
    ['e', 'Which Christmas film has the line "Keep the change, ya filthy animal"?', 'Home Alone', 'Elf', 'Bad Santa', 'Love Actually'],
    ['e', 'What is the main character of "The Nightmare Before Christmas" called?', 'Jack Skellington', 'Edward Scissorhands', 'Beetlejuice', 'Victor Van Dort'],
    ['m', 'In "Home Alone", what are the two burglars called?', 'The Wet Bandits', 'The Sticky Thieves', 'The Night Crew', 'The Bad Santas'],
    ['m', 'How old is Kevin in the first "Home Alone"?', '8', '6', '10', '12'],
    ['m', 'Where does the Grinch live?', 'Mount Crumpit', 'Whoville', 'The North Pole', 'Grinch Valley'],
    ['m', 'In which modern-day country did Saint Nicholas live?', 'Turkey', 'Greece', 'Netherlands', 'Finland'],
    ['m', 'Who released "Santa Tell Me" in 2014?', 'Ariana Grande', 'Taylor Swift', 'Selena Gomez', 'Dua Lipa'],
    ['m', 'Who released the Christmas song "Mistletoe" in 2011?', 'Justin Bieber', 'Shawn Mendes', 'Ed Sheeran', 'Harry Styles'],
    ['m', 'Who sang "Underneath the Tree"?', 'Kelly Clarkson', 'P!nk', 'Carrie Underwood', 'Katy Perry'],
    ['m', 'Who released "Christmas Tree Farm" in 2019?', 'Taylor Swift', 'Billie Eilish', 'Lana Del Rey', 'Halsey'],
    ['m', 'In "Love Actually", what does Mark use to declare his love at the door?', 'Cue cards', 'A guitar', 'A boombox', 'A bunch of roses'],
    ['m', 'Which actor plays the Prime Minister in "Love Actually"?', 'Hugh Grant', 'Colin Firth', 'Alan Rickman', 'Bill Nighy'],
    ['m', 'In "The Polar Express", what is the first gift of Christmas?', 'A sleigh bell', 'A train ticket', 'A snow globe', 'A teddy bear'],
    ['m', 'In Germany, when are Christmas presents usually opened?', '24 December', '25 December', '26 December', '6 January'],
    ['m', 'In which country is eating KFC a Christmas tradition?', 'Japan', 'South Korea', 'Brazil', 'Australia'],
    ['m', 'What does the X in "Xmas" come from?', 'The Greek letter for Christ', 'A kiss', 'The word "extra"', 'The Roman numeral 10'],
    ['m', 'Which of these was NOT one of Santa\'s original eight reindeer?', 'Rudolph', 'Dasher', 'Cupid', 'Donner'],
    ['m', 'How many reindeer pull Santa\'s sleigh, including Rudolph?', '9', '8', '10', '12'],
    ['m', 'Who composed the ballet "The Nutcracker"?', 'Tchaikovsky', 'Mozart', 'Beethoven', 'Bach'],
    ['m', 'How many points does a snowflake usually have?', '6', '5', '8', '4'],
    ['m', 'In which town does Jack Skellington live?', 'Halloween Town', 'Christmas Town', 'Spooky Town', 'Pumpkin Town'],
    ['m', 'Which horned creature punishes naughty children in Alpine folklore?', 'Krampus', 'The Grinch', 'A Gremlin', 'A Troll'],
    ['m', 'What is a baby reindeer called?', 'A calf', 'A kit', 'A foal', 'A cub'],
    ['m', 'Which reindeer grow antlers?', 'Both males and females', 'Only males', 'Only females', 'Only old ones'],
    ['m', 'What is the name of Bob Cratchit\'s sick son in "A Christmas Carol"?', 'Tiny Tim', 'Little John', 'Small Sam', 'Wee Willie'],
    ['m', 'Who plays Santa in "The Santa Clause"?', 'Tim Allen', 'Steve Martin', 'Chevy Chase', 'Robin Williams'],
    ['h', 'In which US state is the town called North Pole?', 'Alaska', 'Minnesota', 'Maine', 'Montana'],
    ['h', 'In which year did "All I Want for Christmas Is You" first hit No. 1 in the US?', '2019', '1994', '2004', '2012'],
    ['h', 'What is Santa\'s postal code in Canada?', 'H0H 0H0', 'N0R 7H', 'XM4 5S', 'SAN 7A'],
    ['e', 'Which drink brand has the famous "Holidays are coming" Christmas truck?', 'Coca-Cola', 'Pepsi', 'Fanta', 'Red Bull'],
    ['e', 'What is the name of the town where the Whos live in "The Grinch"?', 'Whoville', 'Whotown', 'Grinchville', 'Snowville'],
    ['e', 'In "Frozen", what is the name of Elsa\'s sister?', 'Anna', 'Ariel', 'Belle', 'Aurora'],
    ['e', 'What is Santa called in the UK?', 'Father Christmas', 'Uncle Christmas', 'Sir Santa', 'Mister Noel'],
    ['e', 'Where does Santa live?', 'The North Pole', 'The South Pole', 'Iceland', 'Greenland'],
    ['e', '"Jingle bells, jingle bells, jingle all the …"', 'way', 'day', 'night', 'sleigh'],
    ['e', '"Deck the halls with boughs of …"', 'holly', 'ivy', 'pine', 'mistletoe'],
    ['e', 'What colour are holly berries?', 'Red', 'White', 'Blue', 'Black'],
    ['e', 'Which Wham! song comes back in the charts every December?', 'Last Christmas', 'Wake Me Up Before You Go-Go', 'Careless Whisper', 'Freedom'],
    ['m', 'In the game "Whamageddon", you lose when you hear which song?', 'Last Christmas', 'All I Want for Christmas Is You', 'Jingle Bells', 'Feliz Navidad'],
    ['m', 'In the Harry Potter books, what does Mrs Weasley give Ron every Christmas?', 'A knitted jumper', 'Woolly socks', 'Chocolate frogs', 'A book'],
    ['m', 'In "The Grinch", how many sizes does the Grinch\'s heart grow?', '3', '2', '5', '10'],
    ['m', 'Who voices the Grinch in the 2018 animated film?', 'Benedict Cumberbatch', 'Jim Carrey', 'Tom Hiddleston', 'Eddie Redmayne'],
    ['m', 'Which Netflix Christmas film has Vanessa Hudgens playing two lookalikes?', 'The Princess Switch', 'A Christmas Prince', 'Holiday in the Wild', 'Love Hard'],
    ['m', 'In "Love Actually", which song does Billy Mack turn into a Christmas song?', 'Christmas Is All Around', 'Last Christmas', 'Santa Baby', 'Jingle Bell Rock'],
    ['m', 'Who sings the famous 2011 version of "It\'s Beginning to Look a Lot Like Christmas"?', 'Michael Bublé', 'Justin Bieber', 'Ed Sheeran', 'John Legend'],
    ['m', 'Which Christmas film stars Vince Vaughn as Santa\'s older brother?', 'Fred Claus', 'Bad Santa', 'Four Christmases', 'The Christmas Chronicles'],
    ['m', 'In "Home Alone", what does Kevin heat up for his dinner alone?', 'Macaroni and cheese', 'Pizza', 'Chicken nuggets', 'A burger'],
    ['h', 'In "Elf", in which department store does Buddy work?', 'Gimbels', 'Macy\'s', 'Bloomingdale\'s', 'Saks'],
    ['h', 'In "Home Alone 2", in which hotel does Kevin stay?', 'The Plaza Hotel', 'The Ritz', 'The Waldorf Astoria', 'The Hilton'],
    ['h', 'In "Home Alone 2", what is the big toy store called?', 'Duncan\'s Toy Chest', 'FAO Schwarz', 'Toys "R" Us', 'Hamleys'],
  ],

  'Music': [
    ['e', 'Which artist released the album "1989"?', 'Taylor Swift', 'Katy Perry', 'Adele', 'Lady Gaga'],
    ['e', 'Complete the Ed Sheeran song: "Shape of …"', 'You', 'Me', 'Love', 'Us'],
    ['e', 'Who sings "Bad Guy" (2019)?', 'Billie Eilish', 'Lorde', 'Halsey', 'Doja Cat'],
    ['e', 'Which K-pop group released "Dynamite"?', 'BTS', 'BLACKPINK', 'EXO', 'TWICE'],
    ['e', 'Who sang "Blinding Lights"?', 'The Weeknd', 'Drake', 'Post Malone', 'Bruno Mars'],
    ['e', 'Who sang "Rolling in the Deep"?', 'Adele', 'Amy Winehouse', 'Duffy', 'Sia'],
    ['e', 'In which band did Harry Styles become famous?', 'One Direction', 'The Wanted', '5 Seconds of Summer', 'Take That'],
    ['e', 'How many members did One Direction start with?', '5', '4', '6', '3'],
    ['e', 'Which rapper\'s real name is Marshall Mathers?', 'Eminem', 'Drake', 'Jay-Z', '50 Cent'],
    ['e', 'Who is known as the "King of Pop"?', 'Michael Jackson', 'Elvis Presley', 'Prince', 'Justin Timberlake'],
    ['e', 'Which band sang "Bohemian Rhapsody"?', 'Queen', 'The Beatles', 'Led Zeppelin', 'The Rolling Stones'],
    ['e', 'How many keys does a standard piano have?', '88', '76', '100', '64'],
    ['e', 'How many strings does a standard guitar have?', '6', '4', '5', '8'],
    ['e', 'Which Swedish band won Eurovision in 1974 with "Waterloo"?', 'ABBA', 'Roxette', 'Ace of Base', 'Europe'],
    ['e', 'Which girl group sang "Wannabe"?', 'Spice Girls', 'Destiny\'s Child', 'Little Mix', 'Girls Aloud'],
    ['e', 'Who sang "Gangnam Style"?', 'PSY', 'BTS', 'Rain', 'G-Dragon'],
    ['e', 'Who released "Flowers" in 2023?', 'Miley Cyrus', 'Selena Gomez', 'Demi Lovato', 'Ariana Grande'],
    ['e', 'Which Disney character did Miley Cyrus play?', 'Hannah Montana', 'Lizzie McGuire', 'Raven', 'Sharpay'],
    ['e', 'Who sang "Watermelon Sugar"?', 'Harry Styles', 'Niall Horan', 'Shawn Mendes', 'Lewis Capaldi'],
    ['e', 'Which music genre is Bob Marley famous for?', 'Reggae', 'Jazz', 'Rock', 'Country'],
    ['e', 'Who is the lead singer of Coldplay?', 'Chris Martin', 'Chris Brown', 'Chris Pratt', 'Chris Evans'],
    ['e', 'What does "DJ" stand for?', 'Disc jockey', 'Dance judge', 'Digital jukebox', 'Disco junior'],
    ['m', 'Who sang "Levitating"?', 'Dua Lipa', 'Doja Cat', 'Ava Max', 'Rita Ora'],
    ['m', 'Who sang "drivers license" (2021)?', 'Olivia Rodrigo', 'Billie Eilish', 'Sabrina Carpenter', 'Conan Gray'],
    ['m', 'Who released "Espresso" in 2024?', 'Sabrina Carpenter', 'Ariana Grande', 'Chappell Roan', 'Tate McRae'],
    ['m', 'Which song has the line "Don\'t believe me, just watch"?', 'Uptown Funk', '24K Magic', 'Treasure', 'Locked Out of Heaven'],
    ['m', 'Who released "Old Town Road"?', 'Lil Nas X', 'Lil Wayne', 'Lil Uzi Vert', 'Lil Baby'],
    ['m', 'Which country was DJ Avicii from?', 'Sweden', 'Norway', 'Netherlands', 'Denmark'],
    ['m', 'Which country is Drake from?', 'Canada', 'USA', 'UK', 'Jamaica'],
    ['m', 'Which island is Rihanna from?', 'Barbados', 'Jamaica', 'Trinidad', 'The Bahamas'],
    ['m', 'Who released "Thank U, Next"?', 'Ariana Grande', 'Halsey', 'Camila Cabello', 'Normani'],
    ['m', 'Who sang "Despacito" (with Daddy Yankee)?', 'Luis Fonsi', 'Bad Bunny', 'J Balvin', 'Ricky Martin'],
    ['m', 'In which city were The Beatles formed?', 'Liverpool', 'London', 'Manchester', 'Birmingham'],
    ['m', 'Which band released "Smells Like Teen Spirit"?', 'Nirvana', 'Pearl Jam', 'Foo Fighters', 'Green Day'],
    ['m', 'Who headlined the Super Bowl halftime show in February 2025?', 'Kendrick Lamar', 'Usher', 'Rihanna', 'The Weeknd'],
    ['m', 'Who released the diss track "Not Like Us" (2024)?', 'Kendrick Lamar', 'Drake', 'J. Cole', 'Travis Scott'],
    ['m', 'Who sang "Stay" (2021) with Justin Bieber?', 'The Kid LAROI', 'Post Malone', 'Khalid', 'Lil Nas X'],
    ['m', 'On which TV show was Little Mix formed?', 'The X Factor', 'The Voice', 'Pop Idol', 'Britain\'s Got Talent'],
    ['m', 'Which country is Shakira from?', 'Colombia', 'Mexico', 'Spain', 'Argentina'],
    ['m', 'Which singer\'s real name is Stefani Germanotta?', 'Lady Gaga', 'Gwen Stefani', 'Madonna', 'Katy Perry'],
    ['m', 'Which rapper started the fashion brand Yeezy?', 'Kanye West', 'Travis Scott', 'Pharrell Williams', 'Jay-Z'],
    ['m', 'Which band sang "Mr. Brightside"?', 'The Killers', 'The Strokes', 'Arctic Monkeys', 'Kings of Leon'],
    ['m', 'Which country does Spotify come from?', 'Sweden', 'USA', 'Norway', 'Netherlands'],
    ['m', 'Who is the lead singer of the Rolling Stones?', 'Mick Jagger', 'Keith Richards', 'Robert Plant', 'Roger Daltrey'],
    ['m', 'In which group did Beyoncé become famous?', 'Destiny\'s Child', 'TLC', 'The Pussycat Dolls', 'En Vogue'],
    ['m', 'Which band was Freddie Mercury the lead singer of?', 'Queen', 'Genesis', 'Deep Purple', 'The Who'],
    ['m', 'Who was discovered on YouTube as a teenager and sang "Baby"?', 'Justin Bieber', 'Shawn Mendes', 'Charlie Puth', 'Austin Mahone'],
    ['m', 'Which singer released "Hello" in 2015?', 'Adele', 'Sam Smith', 'Ellie Goulding', 'Birdy'],
    ['m', 'What does a metronome do?', 'Keeps the tempo', 'Tunes a guitar', 'Makes music louder', 'Records songs'],
    ['h', 'Which Beyoncé album includes "Formation"?', 'Lemonade', 'Renaissance', '4', 'Dangerously in Love'],
    ['h', 'Which Queen song was used for the title of a 2018 biopic?', 'Bohemian Rhapsody', 'We Will Rock You', 'Don\'t Stop Me Now', 'Under Pressure'],
    ['h', 'Who was the drummer of The Beatles?', 'Ringo Starr', 'George Harrison', 'Paul McCartney', 'Pete Townshend'],
    // Extra batch (Dec 2026)
    ['e', 'Who sang "Shake It Off"?', 'Taylor Swift', 'Katy Perry', 'Selena Gomez', 'Meghan Trainor'],
    ['e', 'Which band sang "Yellow" and "Viva la Vida"?', 'Coldplay', 'Imagine Dragons', 'Keane', 'Snow Patrol'],
    ['e', 'Who sang "Umbrella"?', 'Rihanna', 'Beyoncé', 'Nicki Minaj', 'Ciara'],
    ['e', 'Who sang "Poker Face"?', 'Lady Gaga', 'Katy Perry', 'Ke$ha', 'Britney Spears'],
    ['e', 'Who sang "Billie Jean"?', 'Michael Jackson', 'Prince', 'Stevie Wonder', 'Lionel Richie'],
    ['e', 'Which rapper released "God\'s Plan"?', 'Drake', 'Travis Scott', 'Post Malone', 'J. Cole'],
    ['m', 'Who sang "Toxic" (2004)?', 'Britney Spears', 'Christina Aguilera', 'Jessica Simpson', 'Avril Lavigne'],
    ['m', 'Which band is known for "Seven Nation Army"?', 'The White Stripes', 'The Strokes', 'Arctic Monkeys', 'The Black Keys'],
    ['m', 'Who released the album "Sour" (2021)?', 'Olivia Rodrigo', 'Billie Eilish', 'Gracie Abrams', 'Conan Gray'],
    ['m', 'Which band released the album "Abbey Road"?', 'The Beatles', 'The Rolling Stones', 'Pink Floyd', 'Queen'],
    ['m', 'Which instrument is played with a bow and held between the knees?', 'Cello', 'Violin', 'Viola', 'Harp'],
    ['m', 'Which singer is often called "Queen Bey"?', 'Beyoncé', 'Rihanna', 'Madonna', 'Lizzo'],
  ],

  'Movies & TV': [
    ['e', 'Which school does Harry Potter go to?', 'Hogwarts', 'Durmstrang', 'Beauxbatons', 'Brakebills'],
    ['e', 'What colour is Shrek?', 'Green', 'Blue', 'Brown', 'Yellow'],
    ['e', 'What is the cowboy in "Toy Story" called?', 'Woody', 'Buzz', 'Jessie', 'Rex'],
    ['e', 'Which TV show is about Ross, Rachel, Monica, Chandler, Joey and Phoebe?', 'Friends', 'How I Met Your Mother', 'Seinfeld', 'The Office'],
    ['e', 'Which Netflix show features a girl called Eleven?', 'Stranger Things', 'Wednesday', 'The OA', 'Dark'],
    ['e', 'What kind of fish is Nemo?', 'Clownfish', 'Goldfish', 'Angelfish', 'Pufferfish'],
    ['e', 'Which superhero is Tony Stark?', 'Iron Man', 'Captain America', 'Batman', 'Thor'],
    ['e', 'Who lives in a pineapple under the sea?', 'SpongeBob SquarePants', 'Patrick Star', 'Nemo', 'Ariel'],
    ['e', 'Which actor plays Jack in "Titanic"?', 'Leonardo DiCaprio', 'Brad Pitt', 'Matt Damon', 'Johnny Depp'],
    ['e', 'From which country is "Squid Game"?', 'South Korea', 'Japan', 'China', 'Thailand'],
    ['e', 'Who plays Ken in the "Barbie" movie (2023)?', 'Ryan Gosling', 'Ryan Reynolds', 'Chris Hemsworth', 'Zac Efron'],
    ['e', 'How many Harry Potter books are there?', '7', '6', '8', '9'],
    ['e', 'Which Hogwarts house has a snake as its symbol?', 'Slytherin', 'Gryffindor', 'Hufflepuff', 'Ravenclaw'],
    ['e', 'Which superhero does Scarlett Johansson play in the Marvel films?', 'Black Widow', 'Scarlet Witch', 'Captain Marvel', 'Wasp'],
    ['e', 'In "Star Wars", who is Luke Skywalker\'s father?', 'Darth Vader', 'Obi-Wan Kenobi', 'Han Solo', 'Yoda'],
    ['e', 'In "Wednesday", which family does Wednesday belong to?', 'The Addams Family', 'The Munsters', 'The Simpsons', 'The Belchers'],
    ['e', 'Which actress plays Rue in "Euphoria"?', 'Zendaya', 'Sydney Sweeney', 'Hunter Schafer', 'Jenna Ortega'],
    ['e', 'Which film series is about Dominic Toretto and his "family"?', 'Fast & Furious', 'Mission: Impossible', 'Transformers', 'John Wick'],
    ['e', 'What is James Bond\'s code number?', '007', '001', '700', '070'],
    ['e', 'What is Joey\'s famous pick-up line in "Friends"?', 'How you doin\'?', 'Hey, gorgeous!', 'What\'s up?', 'Nice to meet you!'],
    ['e', 'In which town do the Simpsons live?', 'Springfield', 'Shelbyville', 'Quahog', 'South Park'],
    ['e', 'Who is Simba\'s father in "The Lion King"?', 'Mufasa', 'Scar', 'Rafiki', 'Zazu'],
    ['e', 'Who carries the One Ring to Mordor?', 'Frodo', 'Sam', 'Gandalf', 'Aragorn'],
    ['m', 'Which TV series is set in Westeros?', 'Game of Thrones', 'The Witcher', 'Vikings', 'The Last Kingdom'],
    ['m', 'In "Breaking Bad", what subject does Walter White teach?', 'Chemistry', 'Biology', 'Physics', 'Maths'],
    ['m', 'What is the paper company in the US version of "The Office"?', 'Dunder Mifflin', 'Sabre', 'Staples', 'Wernham Hogg'],
    ['m', 'Which film won Best Picture at the Oscars ceremony of February 2020?', 'Parasite', '1917', 'Joker', 'Once Upon a Time in Hollywood'],
    ['m', 'Which game is played first in "Squid Game"?', 'Red Light, Green Light', 'Tug of war', 'Marbles', 'Dalgona candy'],
    ['m', 'Which Pixar film takes place inside a girl\'s head?', 'Inside Out', 'Soul', 'Up', 'Turning Red'],
    ['m', 'Who directed "Oppenheimer"?', 'Christopher Nolan', 'Steven Spielberg', 'Greta Gerwig', 'Denis Villeneuve'],
    ['m', 'Who directed "Barbie" (2023)?', 'Greta Gerwig', 'Sofia Coppola', 'Olivia Wilde', 'Emerald Fennell'],
    ['m', 'What is the name of Harry Potter\'s owl?', 'Hedwig', 'Errol', 'Pigwidgeon', 'Fawkes'],
    ['m', 'In "Shrek", who does Donkey fall in love with?', 'A dragon', 'A unicorn', 'A horse', 'Fiona'],
    ['m', 'In which country is the original "Money Heist" (La Casa de Papel) made?', 'Spain', 'Mexico', 'Argentina', 'Italy'],
    ['m', 'What is Thor\'s hammer called?', 'Mjölnir', 'Stormbreaker', 'Gungnir', 'Excalibur'],
    ['m', 'In which film does the Joker ask "Why so serious?"', 'The Dark Knight', 'Joker', 'Batman Begins', 'Suicide Squad'],
    ['m', 'Which Netflix series is about a chess prodigy?', 'The Queen\'s Gambit', 'Unorthodox', 'The Crown', 'Mindhunter'],
    ['m', 'Which actress plays Wednesday Addams in the Netflix series?', 'Jenna Ortega', 'Millie Bobby Brown', 'Christina Ricci', 'Sadie Sink'],
    ['m', 'In which city is "Peaky Blinders" set?', 'Birmingham', 'London', 'Manchester', 'Liverpool'],
    ['m', 'Which Disney film has the song "We Don\'t Talk About Bruno"?', 'Encanto', 'Coco', 'Moana', 'Luca'],
    ['m', 'What was Pixar\'s first feature film?', 'Toy Story', 'A Bug\'s Life', 'Monsters, Inc.', 'Cars'],
    ['m', 'How many Infinity Stones are there in the Marvel films?', '6', '5', '7', '9'],
    ['m', 'Which film has the famous line "I\'ll be back"?', 'The Terminator', 'Rambo', 'Predator', 'RoboCop'],
    ['m', 'In which town is "Stranger Things" set?', 'Hawkins', 'Riverdale', 'Derry', 'Twin Peaks'],
    ['m', 'Which "Friends" character has a monkey called Marcel?', 'Ross', 'Joey', 'Chandler', 'Phoebe'],
    ['m', 'What is the "Breaking Bad" spin-off called?', 'Better Call Saul', 'El Camino Road', 'Saul Goodman Law', 'Heisenberg'],
    ['m', 'What is the bar in "The Simpsons" called?', 'Moe\'s Tavern', 'Barney\'s Pub', 'The Drunken Clam', 'Paddy\'s Pub'],
    ['m', 'Which Disney princess has a pet tiger called Rajah?', 'Jasmine', 'Mulan', 'Pocahontas', 'Moana'],
    ['m', 'In which film does a volleyball called Wilson become a best friend?', 'Cast Away', 'Life of Pi', 'The Martian', 'Swiss Family Robinson'],
    ['m', 'In which year was the first Harry Potter film released?', '2001', '1999', '2003', '2005'],
    ['m', 'In "Friends", what is the name of the coffee shop?', 'Central Perk', 'Java Joe\'s', 'The Daily Grind', 'Café Nervosa'],
    ['h', 'Which actor plays James Bond in "Casino Royale" (2006)?', 'Daniel Craig', 'Pierce Brosnan', 'Sean Connery', 'Roger Moore'],
    ['h', 'Which actor voices Woody in "Toy Story"?', 'Tom Hanks', 'Tim Allen', 'Billy Crystal', 'Robin Williams'],
    ['h', 'Which Studio Ghibli film features a bathhouse for spirits?', 'Spirited Away', 'My Neighbor Totoro', 'Howl\'s Moving Castle', 'Princess Mononoke'],
    ['h', 'Who played Hermione Granger in the Harry Potter films?', 'Emma Watson', 'Emma Stone', 'Emma Roberts', 'Bonnie Wright'],
    // Extra batch (Dec 2026)
    ['m', 'In "Shrek", which kingdom does Lord Farquaad rule?', 'Duloc', 'Far Far Away', 'Arendelle', 'Camelot'],
    ['e', 'In which film series do people say "May the Force be with you"?', 'Star Wars', 'Star Trek', 'Avatar', 'Dune'],
    ['e', 'Who is the headmaster of Hogwarts for most of the Harry Potter series?', 'Albus Dumbledore', 'Severus Snape', 'Minerva McGonagall', 'Rubeus Hagrid'],
    ['e', 'What kind of animal is Baloo in "The Jungle Book"?', 'A bear', 'A panther', 'A tiger', 'A monkey'],
    ['e', 'Which actor played Captain Jack Sparrow?', 'Johnny Depp', 'Orlando Bloom', 'Brad Pitt', 'Keanu Reeves'],
    ['e', 'Which superhero is Peter Parker?', 'Spider-Man', 'Batman', 'Iron Man', 'Ant-Man'],
    ['e', 'Which animated film stars the race car Lightning McQueen?', 'Cars', 'Planes', 'Turbo', 'Toy Story'],
    ['m', 'In "Friends", what is Chandler\'s last name?', 'Bing', 'Geller', 'Green', 'Tribbiani'],
    ['m', 'In "The Simpsons", who is Homer\'s boss?', 'Mr. Burns', 'Ned Flanders', 'Moe', 'Krusty'],
    ['m', 'What is the name of the ship with black sails in "Pirates of the Caribbean"?', 'The Black Pearl', 'The Flying Dutchman', 'The Jolly Roger', 'The Queen Anne'],
    ['h', 'In "Game of Thrones", what is Jon Snow\'s direwolf called?', 'Ghost', 'Nymeria', 'Summer', 'Grey Wind'],
    ['m', 'In which Marvel film series does Groot appear?', 'Guardians of the Galaxy', 'Thor', 'Black Panther', 'Doctor Strange'],
  ],

  'Geography': [
    ['e', 'What is the largest ocean on Earth?', 'Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean'],
    ['e', 'Which country is shaped like a boot?', 'Italy', 'Spain', 'Greece', 'Portugal'],
    ['e', 'In which country are the pyramids of Giza?', 'Egypt', 'Mexico', 'Morocco', 'Jordan'],
    ['e', 'How many continents are there?', '7', '5', '6', '8'],
    ['e', 'Which city is nicknamed "The Big Apple"?', 'New York', 'Los Angeles', 'Chicago', 'Boston'],
    ['e', 'In which country do kangaroos live in the wild?', 'Australia', 'South Africa', 'Brazil', 'India'],
    ['e', 'Which currency is used in Japan?', 'Yen', 'Won', 'Yuan', 'Ringgit'],
    ['e', 'Which country has a red maple leaf on its flag?', 'Canada', 'Switzerland', 'Austria', 'Japan'],
    ['e', 'Which language is spoken in Brazil?', 'Portuguese', 'Spanish', 'Brazilian', 'Italian'],
    ['e', 'In which city is the Sagrada Família?', 'Barcelona', 'Madrid', 'Lisbon', 'Rome'],
    ['e', 'Which river flows through London?', 'Thames', 'Seine', 'Danube', 'Rhine'],
    ['e', 'What is the capital of Spain?', 'Madrid', 'Barcelona', 'Seville', 'Valencia'],
    ['m', 'What is the capital of Australia?', 'Canberra', 'Sydney', 'Melbourne', 'Perth'],
    ['m', 'What is the capital of Canada?', 'Ottawa', 'Toronto', 'Vancouver', 'Montreal'],
    ['m', 'What is the smallest country in the world?', 'Vatican City', 'Monaco', 'San Marino', 'Liechtenstein'],
    ['m', 'In which country is Marrakech?', 'Morocco', 'Egypt', 'Tunisia', 'Algeria'],
    ['m', 'Mount Everest lies on the border of Nepal and …?', 'China', 'India', 'Bhutan', 'Pakistan'],
    ['m', 'What is the capital of Turkey?', 'Ankara', 'Istanbul', 'Izmir', 'Antalya'],
    ['m', 'Which is the largest US state by area?', 'Alaska', 'Texas', 'California', 'Montana'],
    ['m', 'What is the capital of Iceland?', 'Reykjavik', 'Oslo', 'Helsinki', 'Nuuk'],
    ['m', 'What is the capital of New Zealand?', 'Wellington', 'Auckland', 'Christchurch', 'Queenstown'],
    ['m', 'Which very salty lake lies between Israel and Jordan?', 'The Dead Sea', 'The Red Sea', 'The Caspian Sea', 'Lake Victoria'],
    ['m', 'In which country is Machu Picchu?', 'Peru', 'Chile', 'Mexico', 'Bolivia'],
    ['m', 'Which country gave the Statue of Liberty to the USA?', 'France', 'United Kingdom', 'Italy', 'Spain'],
    ['h', 'What is the capital of Switzerland?', 'Bern', 'Zurich', 'Geneva', 'Basel'],
    // Extra batch (Dec 2026)
    ['e', 'What is the capital of Italy?', 'Rome', 'Milan', 'Naples', 'Venice'],
    ['e', 'What is the capital of Greece?', 'Athens', 'Thessaloniki', 'Corinth', 'Patras'],
    ['e', 'What is the capital of Egypt?', 'Cairo', 'Alexandria', 'Luxor', 'Giza'],
    ['e', 'What is the capital of South Korea?', 'Seoul', 'Busan', 'Pyongyang', 'Tokyo'],
    ['e', 'What is the capital of Ireland?', 'Dublin', 'Cork', 'Belfast', 'Galway'],
    ['e', 'What is the capital of Thailand?', 'Bangkok', 'Phuket', 'Hanoi', 'Chiang Mai'],
    ['e', 'Which ocean lies between Europe and North America?', 'Atlantic Ocean', 'Pacific Ocean', 'Indian Ocean', 'Arctic Ocean'],
    ['e', 'Which is the largest hot desert in the world?', 'Sahara', 'Gobi', 'Kalahari', 'Atacama'],
    ['e', 'In which Italian city do people travel by gondola?', 'Venice', 'Florence', 'Rome', 'Milan'],
    ['e', 'Which language is mainly spoken in Argentina?', 'Spanish', 'Portuguese', 'Italian', 'English'],
    ['e', 'Which sea lies between Europe and Africa?', 'Mediterranean Sea', 'Red Sea', 'Black Sea', 'North Sea'],
    ['e', 'In which country is the city of Dubai?', 'United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Oman'],
    ['e', 'How many states does the USA have?', '50', '48', '51', '52'],
    ['e', 'In which city is the Golden Gate Bridge?', 'San Francisco', 'Los Angeles', 'Seattle', 'San Diego'],
    ['e', 'In which country is the city of Kyoto?', 'Japan', 'China', 'South Korea', 'Vietnam'],
    ['m', 'What is the capital of Portugal?', 'Lisbon', 'Porto', 'Faro', 'Madrid'],
    ['m', 'What is the capital of Norway?', 'Oslo', 'Bergen', 'Stockholm', 'Helsinki'],
    ['m', 'What is the capital of Poland?', 'Warsaw', 'Kraków', 'Gdańsk', 'Prague'],
    ['m', 'What is the capital of Argentina?', 'Buenos Aires', 'Santiago', 'Córdoba', 'Montevideo'],
    ['m', 'Which mountain range runs along the west side of South America?', 'The Andes', 'The Rockies', 'The Alps', 'The Himalayas'],
    ['m', 'Which country is a whole continent on its own?', 'Australia', 'Greenland', 'Antarctica', 'Madagascar'],
    ['m', 'Which strait separates Spain from Morocco?', 'Strait of Gibraltar', 'Bosporus', 'Strait of Dover', 'Strait of Magellan'],
    ['m', 'Which is the longest river in South America?', 'Amazon', 'Paraná', 'Orinoco', 'Magdalena'],
    ['e', 'What is the capital of Austria?', 'Vienna', 'Salzburg', 'Graz', 'Innsbruck'],
    ['h', 'What is the capital of Morocco?', 'Rabat', 'Marrakech', 'Casablanca', 'Fes'],
    ['h', 'Which of these capitals lies on the river Danube?', 'Vienna', 'Prague', 'Warsaw', 'Rome'],
    ['h', 'What is the capital of Vietnam?', 'Hanoi', 'Ho Chi Minh City', 'Da Nang', 'Bangkok'],
  ],

  'Science & Nature': [
    ['e', 'Which planet is known as the Red Planet?', 'Mars', 'Venus', 'Jupiter', 'Mercury'],
    ['e', 'How many legs does a spider have?', '8', '6', '10', '12'],
    ['e', 'Which gas do plants take in from the air?', 'Carbon dioxide', 'Oxygen', 'Nitrogen', 'Helium'],
    ['e', 'What is the largest planet in our solar system?', 'Jupiter', 'Saturn', 'Neptune', 'Earth'],
    ['e', 'What is the fastest land animal?', 'Cheetah', 'Lion', 'Horse', 'Greyhound'],
    ['e', 'Which planet has the most famous rings?', 'Saturn', 'Jupiter', 'Uranus', 'Mars'],
    ['e', 'What is the largest mammal?', 'Blue whale', 'Elephant', 'Giraffe', 'Orca'],
    ['e', 'At how many °C does water boil (at sea level)?', '100', '90', '120', '80'],
    ['e', 'What is a group of lions called?', 'A pride', 'A pack', 'A herd', 'A gang'],
    ['e', 'What is the hardest natural material?', 'Diamond', 'Gold', 'Iron', 'Quartz'],
    ['e', 'Who came up with the theory of relativity?', 'Albert Einstein', 'Isaac Newton', 'Nikola Tesla', 'Stephen Hawking'],
    ['e', 'How many sides does a hexagon have?', '6', '5', '7', '8'],
    ['e', 'Which vitamin does your skin make from sunlight?', 'Vitamin D', 'Vitamin C', 'Vitamin A', 'Vitamin B12'],
    ['m', 'What is the chemical symbol for gold?', 'Au', 'Ag', 'Go', 'Gd'],
    ['m', 'How many bones does an adult human have?', '206', '186', '256', '306'],
    ['m', 'What is the largest organ of the human body?', 'Skin', 'Liver', 'Brain', 'Lungs'],
    ['m', 'Which star is closest to Earth?', 'The Sun', 'Proxima Centauri', 'Sirius', 'Polaris'],
    ['m', 'How many hearts does an octopus have?', '3', '1', '2', '8'],
    ['m', 'Which blood type can be given to almost everyone?', 'O negative', 'AB positive', 'A positive', 'B negative'],
    ['m', 'Which is the hottest planet in our solar system?', 'Venus', 'Mercury', 'Mars', 'Jupiter'],
    ['m', 'What is a group of crows called?', 'A murder', 'A party', 'A crowd', 'A choir'],
    ['m', 'What is a baby kangaroo called?', 'A joey', 'A cub', 'A pup', 'A kid'],
    ['m', 'Which bird can fly backwards?', 'Hummingbird', 'Eagle', 'Owl', 'Parrot'],
    ['m', 'Where do polar bears live?', 'The Arctic', 'Antarctica', 'Both poles', 'Greenland only'],
    ['m', 'How many teeth does an adult usually have, including wisdom teeth?', '32', '28', '30', '36'],
    ['m', 'What is the smallest prime number?', '2', '1', '3', '0'],
    ['m', 'Which animal is known as the "ship of the desert"?', 'Camel', 'Horse', 'Lizard', 'Ostrich'],
    ['m', 'How long does sunlight take to reach Earth?', 'About 8 minutes', 'About 8 seconds', 'About 1 hour', 'About 1 day'],
    ['h', 'Which planet spins on its side?', 'Uranus', 'Neptune', 'Saturn', 'Venus'],
    ['h', 'What is the most common gas in the air we breathe?', 'Nitrogen', 'Oxygen', 'Carbon dioxide', 'Hydrogen'],
    ['h', 'What is the only mammal that can truly fly?', 'The bat', 'The flying squirrel', 'The sugar glider', 'The colugo'],
    // Extra batch (Dec 2026)
    ['e', 'What is H₂O better known as?', 'Water', 'Salt', 'Oxygen', 'Hydrogen peroxide'],
    ['e', 'How many planets are in our solar system?', '8', '9', '7', '10'],
    ['e', 'What is the largest land animal?', 'African elephant', 'Giraffe', 'Hippopotamus', 'Rhinoceros'],
    ['e', 'What is the tallest animal in the world?', 'Giraffe', 'Elephant', 'Ostrich', 'Camel'],
    ['e', 'Which organ pumps blood around your body?', 'Heart', 'Lungs', 'Liver', 'Kidneys'],
    ['e', 'How many legs does an insect have?', '6', '8', '4', '10'],
    ['e', 'What type of animal is a dolphin?', 'A mammal', 'A fish', 'A reptile', 'An amphibian'],
    ['e', 'What is the name of our galaxy?', 'The Milky Way', 'Andromeda', 'Orion', 'The Sombrero'],
    ['e', 'What do you call an animal that only eats plants?', 'Herbivore', 'Carnivore', 'Omnivore', 'Insectivore'],
    ['e', 'How many colours are usually counted in a rainbow?', '7', '5', '6', '8'],
    ['m', 'Which planet is closest to the Sun?', 'Mercury', 'Venus', 'Mars', 'Earth'],
    ['m', 'What is the chemical symbol for iron?', 'Fe', 'Ir', 'In', 'I'],
    ['m', 'What is the chemical symbol for sodium?', 'Na', 'So', 'Sd', 'S'],
    ['m', 'At how many °F does water freeze?', '32', '0', '100', '212'],
    ['m', 'What is the largest bone in the human body?', 'The femur (thigh bone)', 'The tibia (shin bone)', 'The humerus (upper arm)', 'The spine'],
    ['m', 'What is Pluto officially called since 2006?', 'A dwarf planet', 'A planet', 'A moon', 'An asteroid'],
    ['m', 'Which bird lays the largest eggs?', 'Ostrich', 'Emu', 'Eagle', 'Swan'],
    ['m', 'What do you call animals that are active at night?', 'Nocturnal', 'Diurnal', 'Migratory', 'Dormant'],
    ['m', 'Which blood cells fight infections?', 'White blood cells', 'Red blood cells', 'Platelets', 'Plasma'],
    ['m', 'What is the centre of an atom called?', 'The nucleus', 'The electron', 'The shell', 'The orbit'],
    ['m', 'What does a caterpillar turn into?', 'A butterfly or moth', 'A bee', 'A dragonfly', 'A beetle'],
    ['h', 'Roughly how fast does light travel?', '300,000 km per second', '30,000 km per second', '3,000 km per second', '3 million km per second'],
    ['h', 'Which part of a cell holds the DNA?', 'The nucleus', 'The cell wall', 'The membrane', 'The ribosome'],
  ],

  'Food & Drink': [
    ['e', 'What is the main ingredient of guacamole?', 'Avocado', 'Cucumber', 'Pea', 'Green pepper'],
    ['e', 'From which country does sushi come?', 'Japan', 'China', 'Korea', 'Thailand'],
    ['e', 'Which drink is made from fermented grapes?', 'Wine', 'Beer', 'Cider', 'Vodka'],
    ['e', 'Which country does the Aperol Spritz come from?', 'Italy', 'Spain', 'France', 'Austria'],
    ['e', 'Real Champagne must come from which country?', 'France', 'Italy', 'Spain', 'Germany'],
    ['e', 'Which country does Gouda cheese come from?', 'Netherlands', 'Belgium', 'Switzerland', 'France'],
    ['e', 'Which fruit is in a piña colada?', 'Pineapple', 'Mango', 'Banana', 'Passion fruit'],
    ['e', 'Which fast-food chain sells the Whopper?', 'Burger King', 'McDonald\'s', 'KFC', 'Wendy\'s'],
    ['e', 'Which country does kimchi come from?', 'Korea', 'Japan', 'China', 'Vietnam'],
    ['e', 'Which country does paella come from?', 'Spain', 'Italy', 'Mexico', 'Portugal'],
    ['e', 'How many beef patties are in a Big Mac?', '2', '1', '3', '4'],
    ['m', 'What is the main ingredient of hummus?', 'Chickpeas', 'Lentils', 'Beans', 'Peas'],
    ['m', 'Which nut is used to make marzipan?', 'Almond', 'Walnut', 'Hazelnut', 'Cashew'],
    ['m', 'Which plant is tequila made from?', 'Agave', 'Cactus', 'Sugar cane', 'Corn'],
    ['m', 'Which spirit is in a mojito?', 'Rum', 'Vodka', 'Gin', 'Tequila'],
    ['m', 'Which cocktail is made with vodka, cranberry juice, triple sec and lime?', 'Cosmopolitan', 'Sex on the Beach', 'Margarita', 'Moscow Mule'],
    ['m', 'What is raw sliced fish without rice called in Japanese?', 'Sashimi', 'Nigiri', 'Maki', 'Tempura'],
    ['m', 'Which vegetable is sauerkraut made from?', 'Cabbage', 'Onion', 'Cucumber', 'Lettuce'],
    ['m', 'Which herb is the base of a classic pesto?', 'Basil', 'Parsley', 'Mint', 'Coriander'],
    ['m', 'What does IPA stand for in beer?', 'India Pale Ale', 'Imported Premium Ale', 'Irish Pale Ale', 'International Pilsner Ale'],
    ['m', 'Which juice is the base of a Bloody Mary?', 'Tomato juice', 'Cranberry juice', 'Orange juice', 'Beetroot juice'],
    ['m', 'Which country does feta cheese come from?', 'Greece', 'Turkey', 'Italy', 'Cyprus'],
    ['m', 'Which spirit is the base of a classic Negroni?', 'Gin', 'Vodka', 'Rum', 'Whisky'],
    ['h', 'Which bean is miso made from?', 'Soybean', 'Kidney bean', 'Black bean', 'Mung bean'],
    // Extra batch (Dec 2026)
    ['e', 'Which country does pizza Margherita come from?', 'Italy', 'Greece', 'Spain', 'France'],
    ['e', 'Which fruit is dried to make raisins?', 'Grapes', 'Plums', 'Apricots', 'Figs'],
    ['e', 'Which nut is in Nutella?', 'Hazelnut', 'Almond', 'Walnut', 'Peanut'],
    ['e', 'Which country does sangria come from?', 'Spain', 'Mexico', 'Portugal', 'Italy'],
    ['e', 'Which country is pad thai from?', 'Thailand', 'Vietnam', 'China', 'Japan'],
    ['e', 'Which spirit is the base of a margarita?', 'Tequila', 'Rum', 'Vodka', 'Gin'],
    ['e', 'Which cheese is used on a classic pizza Margherita?', 'Mozzarella', 'Cheddar', 'Gouda', 'Brie'],
    ['e', 'Which fruit is cider made from?', 'Apples', 'Grapes', 'Oranges', 'Cherries'],
    ['e', 'Which country does Prosecco come from?', 'Italy', 'France', 'Spain', 'Portugal'],
    ['e', 'Which country is fish and chips a classic dish of?', 'United Kingdom', 'USA', 'Norway', 'Australia'],
    ['m', 'Which pasta is shaped like a bow tie?', 'Farfalle', 'Penne', 'Fusilli', 'Rigatoni'],
    ['m', 'What are dried plums called?', 'Prunes', 'Raisins', 'Dates', 'Figs'],
    ['m', 'Which spice gives curry its yellow colour?', 'Turmeric', 'Paprika', 'Cumin', 'Cinnamon'],
    ['m', 'Which Italian dessert\'s name means "pick me up"?', 'Tiramisu', 'Panna cotta', 'Cannoli', 'Gelato'],
    ['m', 'Which Japanese drink is made from rice and is often served warm?', 'Sake', 'Matcha', 'Soju', 'Ramune'],
    ['m', 'Which country does Guinness come from?', 'Ireland', 'Scotland', 'England', 'Belgium'],
    ['m', 'Which spice is the most expensive in the world by weight?', 'Saffron', 'Vanilla', 'Cinnamon', 'Black pepper'],
    ['m', 'Which country are pierogi from?', 'Poland', 'Italy', 'Greece', 'Turkey'],
    ['m', 'Which spirit is the base of a Moscow Mule?', 'Vodka', 'Gin', 'Rum', 'Whisky'],
    ['m', 'What is the Italian word for coffee with a lot of foamed milk?', 'Cappuccino', 'Espresso', 'Ristretto', 'Americano'],
    ['h', 'Which pasta\'s name means "little ears"?', 'Orecchiette', 'Farfalle', 'Linguine', 'Tortellini'],
    ['h', 'What is the main ingredient of the Greek dip tzatziki?', 'Yoghurt', 'Chickpeas', 'Aubergine', 'Feta cheese'],
  ],

  'Sports': [
    ['e', 'How many players does a football (soccer) team have on the field?', '11', '10', '12', '9'],
    ['e', 'Which country won the 2022 FIFA World Cup?', 'Argentina', 'France', 'Brazil', 'Croatia'],
    ['e', 'Which sport is played at Wimbledon?', 'Tennis', 'Golf', 'Cricket', 'Polo'],
    ['e', 'Who won his first Formula 1 world title in 2021?', 'Max Verstappen', 'Lando Norris', 'Charles Leclerc', 'Nyck de Vries'],
    ['e', 'How many rings are on the Olympic flag?', '5', '4', '6', '7'],
    ['e', 'Which city hosted the 2024 Summer Olympics?', 'Paris', 'Tokyo', 'Los Angeles', 'London'],
    ['e', 'In which sport do you hit a shuttlecock?', 'Badminton', 'Squash', 'Tennis', 'Table tennis'],
    ['e', 'Which country is Cristiano Ronaldo from?', 'Portugal', 'Spain', 'Brazil', 'Italy'],
    ['e', 'Which country is Usain Bolt from?', 'Jamaica', 'USA', 'Kenya', 'Trinidad'],
    ['e', 'How many points is a basketball shot from behind the arc?', '3', '2', '4', '1'],
    ['m', 'Which football club is nicknamed "The Red Devils"?', 'Manchester United', 'Liverpool', 'Arsenal', 'AC Milan'],
    ['m', 'How long is a marathon?', '42.195 km', '40 km', '45.5 km', '38.6 km'],
    ['m', 'How many points is a touchdown worth in American football?', '6', '3', '7', '5'],
    ['m', 'In which sport does "love" mean zero?', 'Tennis', 'Golf', 'Darts', 'Snooker'],
    ['m', 'What is the highest score with three darts?', '180', '150', '200', '160'],
    ['m', 'How many holes does a standard golf course have?', '18', '9', '12', '21'],
    ['m', 'From which country does judo come?', 'Japan', 'China', 'Korea', 'Thailand'],
    ['m', 'Which NBA team did Michael Jordan win his six titles with?', 'Chicago Bulls', 'LA Lakers', 'Boston Celtics', 'Miami Heat'],
    ['m', 'How long is an Olympic swimming pool?', '50 m', '25 m', '100 m', '75 m'],
    ['m', 'In which city are the 2028 Summer Olympics?', 'Los Angeles', 'Brisbane', 'Madrid', 'Rome'],
    ['h', 'In which sport is the Stanley Cup awarded?', 'Ice hockey', 'Baseball', 'Basketball', 'American football'],
    ['h', 'How many players are on the court per team in volleyball?', '6', '5', '7', '4'],
    // Extra batch (Dec 2026)
    ['e', 'How many players per team are on a basketball court?', '5', '6', '7', '4'],
    ['e', 'How many minutes does a football (soccer) match last, without extra time?', '90', '80', '100', '60'],
    ['e', 'How often are the Summer Olympics held?', 'Every 4 years', 'Every 2 years', 'Every 3 years', 'Every 5 years'],
    ['e', 'In which sport do you do a slam dunk?', 'Basketball', 'Volleyball', 'Tennis', 'Handball'],
    ['e', 'Which country is Lionel Messi from?', 'Argentina', 'Spain', 'Brazil', 'Uruguay'],
    ['e', 'Which sport does Simone Biles do?', 'Gymnastics', 'Swimming', 'Athletics', 'Figure skating'],
    ['e', 'Which sport is Tiger Woods famous for?', 'Golf', 'Tennis', 'Baseball', 'Cricket'],
    ['e', 'What is it called when one player scores three goals in one match?', 'A hat-trick', 'A triple', 'A grand slam', 'A clean sheet'],
    ['e', 'Which colour card sends a football player off the pitch?', 'Red', 'Yellow', 'Blue', 'Black'],
    ['m', 'What colour jersey does the leader of the Tour de France wear?', 'Yellow', 'Green', 'Pink', 'White'],
    ['m', 'Which sport is the Ryder Cup played in?', 'Golf', 'Tennis', 'Cricket', 'Polo'],
    ['m', 'Which country hosted the 2014 FIFA World Cup?', 'Brazil', 'Germany', 'South Africa', 'Russia'],
    ['m', 'Which Grand Slam tennis tournament is played on clay in Paris?', 'Roland Garros (French Open)', 'Wimbledon', 'US Open', 'Australian Open'],
    ['m', 'In which country is the Formula 1 race through the streets of Monte Carlo?', 'Monaco', 'France', 'Italy', 'Spain'],
    ['m', 'How many points is the bullseye worth in darts?', '50', '25', '100', '60'],
    ['m', 'In which sport is there a "scrum"?', 'Rugby', 'American football', 'Hockey', 'Handball'],
    ['h', 'What is the maximum break in snooker (without free balls)?', '147', '155', '180', '100'],
    ['h', 'How many players per team are on the field in rugby union?', '15', '11', '13', '12'],
    ['h', 'Which country won the very first FIFA World Cup in 1930?', 'Uruguay', 'Brazil', 'Italy', 'Argentina'],
  ],

  'Pub Quiz': [
    ['e', 'How many days are in a leap year?', '366', '365', '364', '367'],
    ['e', 'Which app is known for photos that disappear?', 'Snapchat', 'Instagram', 'TikTok', 'BeReal'],
    ['e', 'What does "LOL" stand for?', 'Laughing out loud', 'Lots of love', 'Look out loud', 'Living out loud'],
    ['e', 'Who founded Microsoft together with Paul Allen?', 'Bill Gates', 'Steve Jobs', 'Mark Zuckerberg', 'Jeff Bezos'],
    ['e', 'What is the name of Mario\'s brother?', 'Luigi', 'Wario', 'Toad', 'Yoshi'],
    ['e', 'What does "GOAT" stand for?', 'Greatest of all time', 'Good on any team', 'Going over all things', 'Get out and train'],
    ['e', 'In which game do you build with blocks and run from Creepers?', 'Minecraft', 'Roblox', 'Fortnite', 'Terraria'],
    ['e', 'Which company owns Instagram?', 'Meta', 'Google', 'Microsoft', 'Snap'],
    ['e', 'In which game do you win a "Victory Royale"?', 'Fortnite', 'PUBG', 'Apex Legends', 'Call of Duty'],
    ['e', 'Which Pokémon is Ash\'s best friend?', 'Pikachu', 'Charmander', 'Eevee', 'Squirtle'],
    ['e', 'Which chess piece moves in an L shape?', 'Knight', 'Bishop', 'Rook', 'Queen'],
    ['e', 'What is the name of Mario\'s green dinosaur friend?', 'Yoshi', 'Bowser', 'Donkey Kong', 'Koopa'],
    ['e', 'Who was the first person to walk on the moon?', 'Neil Armstrong', 'Buzz Aldrin', 'Yuri Gagarin', 'Michael Collins'],
    ['e', 'Who painted the Mona Lisa?', 'Leonardo da Vinci', 'Michelangelo', 'Picasso', 'Van Gogh'],
    ['e', 'What does CEO stand for?', 'Chief Executive Officer', 'Central Executive Owner', 'Chief Economic Officer', 'Company Executive Organiser'],
    ['e', 'Which brand has a "swoosh" logo?', 'Nike', 'Adidas', 'Puma', 'Reebok'],
    ['e', 'Which car brand has a prancing horse logo?', 'Ferrari', 'Lamborghini', 'Porsche', 'Maserati'],
    ['e', 'What colour do you get by mixing blue and yellow?', 'Green', 'Purple', 'Orange', 'Brown'],
    ['e', 'How many cards are in a standard deck (without jokers)?', '52', '54', '48', '50'],
    ['e', 'What does GTA stand for?', 'Grand Theft Auto', 'Great Theft Action', 'Grand Total Attack', 'Gang Theft Arena'],
    ['m', 'How many squares are on a chess board?', '64', '81', '100', '48'],
    ['m', 'Which chess piece can only move diagonally?', 'Bishop', 'Knight', 'Rook', 'King'],
    ['m', 'What is the name of the hero in "The Legend of Zelda"?', 'Link', 'Zelda', 'Ganon', 'Navi'],
    ['m', 'In which year did the Titanic sink?', '1912', '1905', '1921', '1898'],
    ['m', 'In which year did humans first land on the moon?', '1969', '1959', '1972', '1965'],
    ['m', 'In which museum does the Mona Lisa hang?', 'The Louvre', 'The Prado', 'The Uffizi', 'The Rijksmuseum'],
    ['m', 'How many hours are in a week?', '168', '144', '186', '192'],
    ['m', 'What is L in Roman numerals?', '50', '100', '500', '1000'],
    ['m', 'In which year did the Berlin Wall fall?', '1989', '1991', '1985', '1979'],
    ['m', 'Which zodiac sign is a crab?', 'Cancer', 'Scorpio', 'Pisces', 'Capricorn'],
    ['m', 'In poker, which hand is the highest?', 'Royal flush', 'Four of a kind', 'Full house', 'Straight flush'],
    ['m', 'What is the fear of spiders called?', 'Arachnophobia', 'Claustrophobia', 'Acrophobia', 'Agoraphobia'],
    ['m', 'What does "www" stand for in a web address?', 'World Wide Web', 'World Web Wide', 'Wide World Web', 'Web World Wide'],
    ['m', 'How many minutes are in a day?', '1,440', '1,240', '1,640', '2,400'],
    ['h', 'In which year was Instagram launched?', '2010', '2006', '2012', '2014'],
    ['h', 'Which newspaper bought the word game Wordle?', 'The New York Times', 'The Guardian', 'The Washington Post', 'The Times'],
    ['h', 'Which Pokémon is number 1 in the Pokédex?', 'Bulbasaur', 'Pikachu', 'Charmander', 'Mew'],
    ['h', 'In which country was Tetris invented?', 'Soviet Union', 'Japan', 'USA', 'Germany'],
    // Extra batch (Dec 2026)
    ['e', 'What is the plural of "mouse" (the animal)?', 'Mice', 'Mouses', 'Meese', 'Mousen'],
    ['e', 'How many seconds are in an hour?', '3,600', '360', '6,000', '1,440'],
    ['e', 'Which month has the fewest days?', 'February', 'April', 'June', 'November'],
    ['e', 'What is the square root of 144?', '12', '14', '11', '16'],
    ['e', 'How many zeros are in one million?', '6', '5', '7', '9'],
    ['e', 'What is X in Roman numerals?', '10', '5', '50', '100'],
    ['e', 'What is a shape with eight sides called?', 'Octagon', 'Hexagon', 'Pentagon', 'Decagon'],
    ['e', 'What colour are the Smurfs?', 'Blue', 'Green', 'Purple', 'Yellow'],
    ['e', 'Which detective lives at 221B Baker Street?', 'Sherlock Holmes', 'Hercule Poirot', 'Miss Marple', 'Inspector Clouseau'],
    ['e', 'Who wrote "Romeo and Juliet"?', 'William Shakespeare', 'Charles Dickens', 'Jane Austen', 'Oscar Wilde'],
    ['e', 'How many years are in a millennium?', '1,000', '100', '10,000', '500'],
    ['m', 'What is C in Roman numerals?', '100', '50', '500', '1,000'],
    ['m', 'Which superhero is called "the Caped Crusader"?', 'Batman', 'Superman', 'Spider-Man', 'Captain America'],
    ['m', 'What do you call a word that reads the same backwards, like "racecar"?', 'A palindrome', 'An anagram', 'A homonym', 'An acronym'],
    ['m', 'Which board game has Colonel Mustard and Professor Plum?', 'Cluedo (Clue)', 'Monopoly', 'Risk', 'Scrabble'],
    ['m', 'What is the fear of small, closed spaces called?', 'Claustrophobia', 'Agoraphobia', 'Acrophobia', 'Arachnophobia'],
    ['m', 'How many players per team fly on the pitch in Quidditch?', '7', '5', '6', '11'],
    ['m', 'What is the moustached man on the Monopoly box called?', 'Mr. Monopoly', 'Mr. Moneybags', 'The Banker', 'Uncle Sam'],
    ['m', 'What is the name of the famous bell in London\'s clock tower?', 'Big Ben', 'Little John', 'Great Tom', 'Old Bailey'],
    ['h', 'How many dots are on a normal die in total?', '21', '18', '24', '20'],
    ['h', 'How many sides does a dodecagon have?', '12', '10', '20', '9'],
  ],
  'History': [
    ['e', 'In which year did the Second World War end?', '1945', '1944', '1946', '1939'],
    ['e', 'Which ship sank on its first voyage in 1912?', 'Titanic', 'Lusitania', 'Britannic', 'Queen Mary'],
    ['e', 'Who was the first president of the United States?', 'George Washington', 'Abraham Lincoln', 'Thomas Jefferson', 'John Adams'],
    ['e', 'Which building in Rome was used for gladiator fights?', 'The Colosseum', 'The Pantheon', 'The Parthenon', 'St Peter\'s Basilica'],
    ['e', 'In which city did a wall divide East and West from 1961 to 1989?', 'Berlin', 'Vienna', 'Prague', 'Warsaw'],
    ['e', 'Who wrote a famous diary while hiding in a secret annex in Amsterdam?', 'Anne Frank', 'Etty Hillesum', 'Corrie ten Boom', 'Miep Gies'],
    ['e', 'Where did the Vikings mainly come from?', 'Scandinavia', 'Ireland', 'Germany', 'Russia'],
    ['e', 'In which year did the 9/11 attacks take place?', '2001', '1999', '2003', '2005'],
    ['e', 'Which queen reigned over the UK for 70 years, until 2022?', 'Elizabeth II', 'Victoria', 'Elizabeth I', 'Anne'],
    ['e', 'Which explorer reached the Americas in 1492?', 'Christopher Columbus', 'Vasco da Gama', 'Ferdinand Magellan', 'Amerigo Vespucci'],
    ['e', 'Who was the British prime minister for most of the Second World War?', 'Winston Churchill', 'Neville Chamberlain', 'Clement Attlee', 'Margaret Thatcher'],
    ['m', 'Which city was buried by the eruption of Vesuvius in the year 79?', 'Pompeii', 'Naples', 'Rome', 'Florence'],
    ['m', 'Which French emperor lost the Battle of Waterloo?', 'Napoleon Bonaparte', 'Louis XVI', 'Charlemagne', 'Charles de Gaulle'],
    ['m', 'In which year did euro coins and notes come into use?', '2002', '1999', '2000', '2004'],
    ['m', 'Nelson Mandela became president of which country?', 'South Africa', 'Kenya', 'Zimbabwe', 'Nigeria'],
    ['m', 'Which country launched Sputnik, the first satellite in space?', 'Soviet Union', 'USA', 'China', 'Germany'],
    ['m', 'Johannes Gutenberg is famous for which invention?', 'The printing press', 'The telescope', 'The steam engine', 'The compass'],
    ['m', 'In which year did the French Revolution begin?', '1789', '1689', '1815', '1848'],
    ['m', 'Who was the first person in space?', 'Yuri Gagarin', 'Neil Armstrong', 'John Glenn', 'Alan Shepard'],
    ['m', 'Whose almost untouched tomb was found in Egypt in 1922?', 'Tutankhamun', 'Ramses II', 'Cleopatra', 'Khufu'],
    ['m', 'Which civilisation built Machu Picchu?', 'The Inca', 'The Maya', 'The Aztecs', 'The Olmecs'],
    ['h', 'Which of the Seven Wonders of the Ancient World is still standing?', 'The Great Pyramid of Giza', 'The Colossus of Rhodes', 'The Hanging Gardens of Babylon', 'The Lighthouse of Alexandria'],
    ['h', 'In which year did the Chernobyl disaster happen?', '1986', '1979', '1991', '1984'],
    // Extra batch (Dec 2026)
    ['e', 'Which ancient people built the pyramids of Giza?', 'The Egyptians', 'The Romans', 'The Greeks', 'The Maya'],
    ['e', 'In which country did the Olympic Games begin?', 'Greece', 'Italy', 'Egypt', 'France'],
    ['e', 'Julius Caesar was a leader of which ancient people?', 'The Romans', 'The Greeks', 'The Egyptians', 'The Vikings'],
    ['e', 'Which civil rights leader gave the "I Have a Dream" speech?', 'Martin Luther King Jr.', 'Malcolm X', 'Barack Obama', 'Nelson Mandela'],
    ['e', 'Which country are samurai from?', 'Japan', 'China', 'Korea', 'Mongolia'],
    ['e', 'What did the United Kingdom leave with "Brexit"?', 'The European Union', 'NATO', 'The United Nations', 'The Commonwealth'],
    ['m', 'In which year did the First World War begin?', '1914', '1918', '1939', '1905'],
    ['m', 'Which US president was assassinated in 1963?', 'John F. Kennedy', 'Abraham Lincoln', 'Richard Nixon', 'Franklin D. Roosevelt'],
    ['m', 'Which queen of ancient Egypt was in love with Mark Antony?', 'Cleopatra', 'Nefertiti', 'Hatshepsut', 'Isis'],
    ['m', 'Who was the first woman to win a Nobel Prize?', 'Marie Curie', 'Florence Nightingale', 'Rosalind Franklin', 'Ada Lovelace'],
    ['m', 'Which country was ruled by tsars?', 'Russia', 'Poland', 'Turkey', 'Greece'],
    ['m', 'Who made the first powered aeroplane flights in 1903?', 'The Wright brothers', 'Thomas Edison', 'Henry Ford', 'Amelia Earhart'],
    ['m', 'Which empire built Hadrian\'s Wall in Britain?', 'The Roman Empire', 'The Viking Empire', 'The Ottoman Empire', 'The British Empire'],
    ['h', 'Which civilisation built Chichén Itzá in Mexico?', 'The Maya', 'The Inca', 'The Aztecs', 'The Olmecs'],
    ['h', 'On which ship did the Pilgrims sail to America in 1620?', 'The Mayflower', 'The Santa Maria', 'The Endeavour', 'The Victory'],
    ['h', 'In which city was President Kennedy shot?', 'Dallas', 'Washington, D.C.', 'New York', 'Chicago'],
  ],

  'Emoji Puzzles': [
    ['e', 'Which film is this? 🦁👑', 'The Lion King', 'Madagascar', 'The Jungle Book', 'Tarzan'],
    ['e', 'Which film is this? ❄️👸⛄', 'Frozen', 'Tangled', 'Brave', 'Moana'],
    ['e', 'Which film is this? 🕷️🧑', 'Spider-Man', 'Ant-Man', 'Batman', 'Iron Man'],
    ['e', 'Which film is this? 🧙‍♂️⚡👓', 'Harry Potter', 'The Hobbit', 'Doctor Strange', 'Merlin'],
    ['e', 'Which film is this? 🚢🧊💔', 'Titanic', 'Frozen', 'Ice Age', 'Pirates of the Caribbean'],
    ['e', 'Which film is this? 🦈🌊😱', 'Jaws', 'Finding Nemo', 'Titanic', 'Moana'],
    ['e', 'Which film is this? 👦🏠🎄😱', 'Home Alone', 'Elf', 'The Grinch', 'Bad Santa'],
    ['e', 'Which film is this? 🟢😠🎄🎁', 'The Grinch', 'Shrek', 'Elf', 'Krampus'],
    ['e', 'Which film is this? 🐼🥋', 'Kung Fu Panda', 'The Karate Kid', 'Mulan', 'Big Hero 6'],
    ['e', 'Which film is this? 🌹🧔🏰', 'Beauty and the Beast', 'Shrek', 'Frozen', 'Tangled'],
    ['e', 'Which film is this? 🏠🎈👴', 'Up', 'Monsters, Inc.', 'Coco', 'Cars'],
    ['m', 'Which film is this? 🐀👨‍🍳', 'Ratatouille', 'Stuart Little', 'Flushed Away', 'Chef'],
    ['m', 'Which film is this? 👗👠😈', 'The Devil Wears Prada', 'Mean Girls', 'Legally Blonde', 'Clueless'],
    ['m', 'Which film is this? 💍🌋', 'The Lord of the Rings', 'Dante\'s Peak', 'Pompeii', 'Moana'],
    ['m', 'Which film is this? 🦖🏝️', 'Jurassic Park', 'King Kong', 'Godzilla', 'Cast Away'],
    ['m', 'Which film is this? 🔴💊🔵💊', 'The Matrix', 'Inception', 'Tenet', 'Ex Machina'],
    ['m', 'Which film is this? 🧠😀😢😡', 'Inside Out', 'Soul', 'Up', 'Encanto'],
    ['m', 'Which film is this? 👸🐸💋', 'The Princess and the Frog', 'Shrek', 'Enchanted', 'Tangled'],
    ['m', 'Which film is this? 🤡🎈', 'It', 'Joker', 'Up', 'Dumbo'],
    ['m', 'Which film is this? 🍫🏭🎫', 'Charlie and the Chocolate Factory', 'Matilda', 'Ratatouille', 'Hotel Transylvania'],
    ['m', 'Which series is this? ⚗️👨‍🏫💰', 'Breaking Bad', 'The Office', 'Suits', 'Narcos'],
    ['m', 'Which series is this? 🦑🎮💰', 'Squid Game', 'Money Heist', 'Black Mirror', 'The Hunger Games'],
    ['m', 'Which series is this? 🔦🚲👧🧇', 'Stranger Things', 'Wednesday', 'Dark', 'The Goonies'],
    ['m', 'Which Rihanna song is this? ☂️', 'Umbrella', 'Diamonds', 'Work', 'Rude Boy'],
    ['m', 'Which song is this? 🍉🍬', 'Watermelon Sugar', 'Sugar', 'Candy Shop', 'Cherry Bomb'],
    ['m', 'Which song is this? 🌧️💜', 'Purple Rain', 'Umbrella', 'Blue Monday', 'Rain on Me'],
    ['m', 'Which Christmas song is this? 🚗🏠🎄', 'Driving Home for Christmas', 'Last Christmas', 'Jingle Bell Rock', 'Sleigh Ride'],
    ['h', 'Which film is this? 👽📞🏠', 'E.T.', 'Men in Black', 'Independence Day', 'Signs'],
    ['h', 'Which film is this? 🕰️🚗⚡', 'Back to the Future', 'Cars', 'Tenet', 'Interstellar'],
    ['h', 'Which film is this? 🧛🏨', 'Hotel Transylvania', 'Twilight', 'Dracula', 'Van Helsing'],
    ['h', 'Which film is this? 🤵🥂😵🐯', 'The Hangover', 'Bridesmaids', 'Wedding Crashers', 'Mamma Mia!'],
    ['h', 'Which film is this? 🏃‍♂️🍫📦🪶', 'Forrest Gump', 'Chocolat', 'Big', 'Cast Away'],
    ['h', 'Which film is this? 🐝🎬', 'Bee Movie', 'A Bug\'s Life', 'Antz', 'Ice Age'],
  ],

  'Internet & Pop Culture': [
    ['e', 'What does "FOMO" stand for?', 'Fear of missing out', 'Friends of my office', 'Follow or move on', 'Free online movie'],
    ['e', 'What does "DM" stand for on social media?', 'Direct message', 'Daily meme', 'Digital mail', 'Don\'t mind'],
    ['e', 'What does "POV" stand for?', 'Point of view', 'Piece of video', 'Post of the day', 'Part of vlog'],
    ['e', 'Which word is "rizz" short for?', 'Charisma', 'Risotto', 'Rizzle', 'Ritual'],
    ['e', 'Which video game character is a fast blue hedgehog?', 'Sonic', 'Spyro', 'Crash', 'Kirby'],
    ['e', 'Which company makes the PlayStation?', 'Sony', 'Microsoft', 'Nintendo', 'Samsung'],
    ['e', 'Which company makes the Xbox?', 'Microsoft', 'Sony', 'Nintendo', 'Apple'],
    ['e', 'In which game do you try to find the "impostor" on a spaceship?', 'Among Us', 'Fall Guys', 'Roblox', 'Valorant'],
    ['e', 'Netflix and …?', 'Chill', 'Relax', 'Snacks', 'Sleep'],
    ['e', 'Who bought Twitter in 2022?', 'Elon Musk', 'Mark Zuckerberg', 'Jeff Bezos', 'Bill Gates'],
    ['e', 'Which was the first cryptocurrency?', 'Bitcoin', 'Ethereum', 'Dogecoin', 'Litecoin'],
    ['e', 'What colour is the WhatsApp logo?', 'Green', 'Blue', 'Yellow', 'Purple'],
    ['e', 'In which year did COVID lockdowns start across Europe?', '2020', '2019', '2021', '2018'],
    ['e', 'Which Swedish store is famous for flat-pack furniture and meatballs?', 'IKEA', 'H&M', 'Jysk', 'Clas Ohlson'],
    ['e', 'Which Kardashian-Jenner sister started Kylie Cosmetics?', 'Kylie Jenner', 'Kendall Jenner', 'Kim Kardashian', 'Khloé Kardashian'],
    ['e', 'Which app was made by the Chinese company ByteDance?', 'TikTok', 'Instagram', 'Snapchat', 'Pinterest'],
    ['m', 'What does "NPC" stand for in gaming?', 'Non-player character', 'New player challenge', 'Next power cell', 'Normal play class'],
    ['m', 'What is OpenAI\'s famous chatbot called?', 'ChatGPT', 'Gemini', 'Siri', 'Alexa'],
    ['m', 'What was Twitter renamed to in 2023?', 'X', 'Threads', 'Bird', 'Post'],
    ['m', 'On which purple platform do gamers livestream?', 'Twitch', 'Kick', 'Discord', 'Reddit'],
    ['m', 'In which year did the first iPhone come out?', '2007', '2005', '2009', '2010'],
    ['m', 'What does "GG" mean at the end of an online game?', 'Good game', 'Go go', 'Get going', 'Great goal'],
    ['m', 'What does "IRL" mean?', 'In real life', 'I really laughed', 'In rush lately', 'I\'m running late'],
    ['m', 'What is BeReal known for?', 'One photo a day at a random time', 'Only black-and-white photos', 'Videos of 1 second', 'Anonymous messages'],
    ['m', 'In which game series do you play as Kratos?', 'God of War', 'Assassin\'s Creed', 'Halo', 'The Witcher'],
    ['m', 'In Fortnite, what is the shrinking danger zone called?', 'The storm', 'The fog', 'The fire', 'The void'],
    ['m', 'What is the official name of the 😂 emoji?', 'Face with Tears of Joy', 'Laughing Out Loud', 'Crying Laughing', 'Happy Tears'],
    ['m', 'In "Love Island", where do the contestants live?', 'The villa', 'The house', 'The island hut', 'The resort'],
    ['m', 'What is MrBeast famous for?', 'Huge challenges and giveaways', 'Cooking videos', 'Make-up tutorials', 'Gaming speedruns'],
    ['m', 'Which company owns Marvel Studios?', 'Disney', 'Warner Bros.', 'Sony', 'Netflix'],
    ['m', 'Which brand made the famous, almost unbreakable 3310 phone?', 'Nokia', 'Motorola', 'Samsung', 'Ericsson'],
    ['m', 'Which game company makes the EA Sports FC (formerly FIFA) games?', 'EA', 'Ubisoft', 'Konami', 'Activision'],
    ['h', 'In which year was YouTube founded?', '2005', '2003', '2007', '2009'],
    ['h', 'What was Facebook called when it launched in 2004?', 'TheFacebook', 'FriendBook', 'CampusLink', 'FaceSpace'],
    ['h', 'Which company makes Fortnite?', 'Epic Games', 'Riot Games', 'Blizzard', 'Valve'],
    ['h', 'What does GIF stand for?', 'Graphics Interchange Format', 'Graphic Image File', 'General Internet Format', 'Great Internet Frame'],
    ['h', 'The Ice Bucket Challenge (2014) raised money for research into which disease?', 'ALS', 'Cancer', 'Diabetes', 'Malaria'],
    // Extra batch (Dec 2026)
    ['e', 'Which app has a ghost as its logo?', 'Snapchat', 'TikTok', 'Instagram', 'Discord'],
    ['e', 'What does "BRB" stand for?', 'Be right back', 'Bring rice back', 'Big round bed', 'Be really brave'],
    ['e', 'Which 2016 phone game sent people outside to catch Pokémon?', 'Pokémon GO', 'Pokémon Sword', 'Pokémon Snap', 'Pokémon Sleep'],
    ['m', 'What does "TL;DR" mean?', 'Too long; didn\'t read', 'Too lazy; don\'t reply', 'Totally lost; don\'t remember', 'To laugh; dying right'],
    ['m', 'What does "AFK" stand for?', 'Away from keyboard', 'Always friendly kid', 'Ask for kindness', 'Another funny keyword'],
    ['m', 'What is the default player character in Minecraft called?', 'Steve', 'Alex', 'Herobrine', 'Notch'],
    ['m', 'In "Among Us", what are the players who are not the impostor called?', 'Crewmates', 'Sailors', 'Astronauts', 'Survivors'],
    ['m', 'What does "ngl" mean in a text?', 'Not gonna lie', 'Never gonna leave', 'Nice game, legend', 'No good looks'],
    ['m', 'What does "SMH" stand for?', 'Shaking my head', 'So much hate', 'Send me home', 'Show me how'],
    ['h', 'What does "ICYMI" stand for?', 'In case you missed it', 'I can\'t yet make it', 'If cute, you message instantly', 'In crowds, you might ignore'],
  ],
};

// Flags: [difficulty, country, wrong, wrong, wrong]. The country name must be a
// key in flags.js (that's where the drawing comes from). The wrong answers are
// never a near-identical flag (e.g. no Chad next to Romania).
const FLAG_BANK = [
  ['e', 'France', 'Netherlands', 'Russia', 'Italy'],
  ['e', 'Italy', 'Ireland', 'Mexico', 'Hungary'],
  ['e', 'Germany', 'Belgium', 'Austria', 'Spain'],
  ['e', 'Japan', 'South Korea', 'China', 'Bangladesh'],
  ['e', 'United Kingdom', 'Australia', 'New Zealand', 'USA'],
  ['e', 'USA', 'United Kingdom', 'Australia', 'Canada'],
  ['e', 'Canada', 'USA', 'Switzerland', 'Austria'],
  ['e', 'Spain', 'Portugal', 'Colombia', 'Germany'],
  ['e', 'Brazil', 'Portugal', 'Argentina', 'Colombia'],
  ['e', 'China', 'Vietnam', 'Japan', 'South Korea'],
  ['e', 'Switzerland', 'Denmark', 'Austria', 'Sweden'],
  ['e', 'Sweden', 'Norway', 'Finland', 'Denmark'],
  ['e', 'Turkey', 'Pakistan', 'Morocco', 'Greece'],
  ['e', 'Greece', 'Israel', 'Finland', 'Argentina'],
  ['m', 'Belgium', 'Germany', 'Romania', 'France'],
  ['m', 'Ireland', 'Italy', 'India', 'Hungary'],
  ['m', 'Norway', 'Iceland', 'Denmark', 'Finland'],
  ['m', 'Denmark', 'Switzerland', 'Norway', 'Sweden'],
  ['m', 'Finland', 'Sweden', 'Iceland', 'Greece'],
  ['m', 'Poland', 'Indonesia', 'Monaco', 'Austria'],
  ['m', 'Austria', 'Poland', 'Switzerland', 'Denmark'],
  ['m', 'Russia', 'Netherlands', 'France', 'Serbia'],
  ['m', 'Ukraine', 'Sweden', 'Romania', 'Colombia'],
  ['m', 'Argentina', 'Uruguay', 'Greece', 'Israel'],
  ['m', 'India', 'Ireland', 'Pakistan', 'Sri Lanka'],
  ['m', 'Jamaica', 'South Africa', 'Tanzania', 'Brazil'],
  ['m', 'Australia', 'New Zealand', 'United Kingdom', 'Canada'],
  ['m', 'Israel', 'Greece', 'Argentina', 'Finland'],
  ['m', 'Czech Republic', 'Poland', 'Slovakia', 'Austria'],
  ['m', 'Cuba', 'Chile', 'Philippines', 'Panama'],
  ['m', 'South Africa', 'Jamaica', 'Kenya', 'Zimbabwe'],
  ['m', 'Vietnam', 'China', 'Turkey', 'Morocco'],
  ['m', 'Chile', 'Cuba', 'Czech Republic', 'Panama'],
  ['m', 'Iceland', 'Norway', 'Finland', 'Denmark'],
  ['m', 'Hungary', 'Italy', 'Bulgaria', 'Austria'],
  ['h', 'Romania', 'Belgium', 'Moldova', 'France'],
  ['h', 'Lithuania', 'Bolivia', 'Ethiopia', 'Ghana'],
  ['h', 'Estonia', 'Latvia', 'Finland', 'Botswana'],
  ['h', 'Colombia', 'Venezuela', 'Ukraine', 'Romania'],
  ['h', 'Thailand', 'Laos', 'Cambodia', 'Malaysia'],
  ['h', 'Nigeria', 'Italy', 'Ireland', 'Pakistan'],
  ['h', 'Bangladesh', 'Japan', 'Palau', 'South Korea'],
  ['h', 'Pakistan', 'Turkey', 'Algeria', 'Azerbaijan'],
  ['h', 'New Zealand', 'Australia', 'United Kingdom', 'Fiji'],
  ['h', 'Qatar', 'Saudi Arabia', 'UAE', 'Kuwait'],
];
const FLAG_QUESTION = 'Which country\'s flag is this?';

// Country outlines: [difficulty, country, wrong, wrong, wrong]. The country must
// be a key in country-shapes.js.
const OUTLINE_BANK = [
  ['e', 'Italy', 'Spain', 'Greece', 'Portugal'],
  ['e', 'Australia', 'New Zealand', 'Brazil', 'South Africa'],
  ['e', 'United Kingdom', 'Ireland', 'Iceland', 'Denmark'],
  ['e', 'Japan', 'Philippines', 'South Korea', 'New Zealand'],
  ['e', 'Chile', 'Argentina', 'Peru', 'Norway'],
  ['e', 'India', 'Pakistan', 'Brazil', 'Mexico'],
  ['e', 'USA', 'Canada', 'Mexico', 'Brazil'],
  ['e', 'Spain', 'Portugal', 'France', 'Italy'],
  ['e', 'France', 'Germany', 'Spain', 'Poland'],
  ['e', 'Brazil', 'Argentina', 'Mexico', 'Australia'],
  ['m', 'Greece', 'Turkey', 'Croatia', 'Italy'],
  ['m', 'Egypt', 'Saudi Arabia', 'Morocco', 'Libya'],
  ['m', 'Norway', 'Sweden', 'Finland', 'Chile'],
  ['m', 'Mexico', 'Peru', 'Spain', 'Cuba'],
  ['m', 'Ireland', 'Iceland', 'United Kingdom', 'Denmark'],
  ['m', 'Germany', 'France', 'Poland', 'Austria'],
  ['m', 'Portugal', 'Spain', 'Chile', 'Norway'],
  ['m', 'Turkey', 'Greece', 'Egypt', 'Iran'],
  ['m', 'Sweden', 'Norway', 'Finland', 'Chile'],
  ['m', 'New Zealand', 'Japan', 'Australia', 'Chile'],
  ['m', 'South Africa', 'Australia', 'Brazil', 'Kenya'],
  ['m', 'Iceland', 'Ireland', 'Greenland', 'Denmark'],
  ['m', 'Argentina', 'Chile', 'Peru', 'Brazil'],
  ['m', 'Vietnam', 'Thailand', 'Chile', 'Japan'],
  ['m', 'Madagascar', 'Sri Lanka', 'Cuba', 'Iceland'],
  ['m', 'Cuba', 'Jamaica', 'Madagascar', 'Philippines'],
  ['m', 'Canada', 'USA', 'Russia', 'Greenland'],
  ['m', 'China', 'India', 'Russia', 'Mexico'],
  ['m', 'Netherlands', 'Belgium', 'Denmark', 'Germany'],
  ['m', 'Switzerland', 'Austria', 'Belgium', 'Poland'],
  ['m', 'Finland', 'Sweden', 'Norway', 'Poland'],
  ['h', 'Poland', 'Germany', 'France', 'Austria'],
  ['h', 'Peru', 'Chile', 'Colombia', 'Mexico'],
  ['h', 'Thailand', 'Vietnam', 'Cambodia', 'Malaysia'],
  ['h', 'Croatia', 'Greece', 'Austria', 'Portugal'],
  ['h', 'Austria', 'Switzerland', 'Croatia', 'Czech Republic'],
  ['h', 'Denmark', 'Netherlands', 'Norway', 'Ireland'],
  ['h', 'Morocco', 'Egypt', 'Portugal', 'Chile'],
  ['h', 'Saudi Arabia', 'Egypt', 'Turkey', 'Iran'],
  ['h', 'Indonesia', 'Philippines', 'Japan', 'Malaysia'],
  ['h', 'Philippines', 'Japan', 'Indonesia', 'New Zealand'],
  ['h', 'South Korea', 'Japan', 'Vietnam', 'Portugal'],
  ['h', 'Cambodia', 'Thailand', 'Poland', 'Switzerland'],
  ['m', 'Sri Lanka', 'Madagascar', 'Iceland', 'Cyprus'],
  ['m', 'Ukraine', 'Poland', 'Romania', 'Belarus'],
  ['m', 'Belgium', 'Netherlands', 'Luxembourg', 'Switzerland'],
  ['m', 'Colombia', 'Venezuela', 'Peru', 'Ecuador'],
  ['m', 'Mongolia', 'Kazakhstan', 'China', 'Russia'],
  ['h', 'Jamaica', 'Cuba', 'Puerto Rico', 'Trinidad and Tobago'],
  ['h', 'Romania', 'Bulgaria', 'Hungary', 'Moldova'],
  ['h', 'Kenya', 'Tanzania', 'Uganda', 'Ethiopia'],
  ['h', 'Nigeria', 'Ghana', 'Cameroon', 'Niger'],
  ['h', 'Iran', 'Iraq', 'Afghanistan', 'Saudi Arabia'],
  ['h', 'Pakistan', 'Afghanistan', 'India', 'Iran'],
  ['h', 'Hungary', 'Austria', 'Romania', 'Czech Republic'],
  ['h', 'Nepal', 'Bhutan', 'Bangladesh', 'Myanmar'],
  ['h', 'Panama', 'Costa Rica', 'Nicaragua', 'Honduras'],
  ['h', 'Bolivia', 'Paraguay', 'Peru', 'Ecuador'],
  ['h', 'Uruguay', 'Paraguay', 'Argentina', 'Chile'],
  ['h', 'Malaysia', 'Indonesia', 'Thailand', 'Philippines'],
  ['h', 'Bulgaria', 'Romania', 'Greece', 'Serbia'],
];
const OUTLINE_QUESTION = 'Which country has this shape?';

// Photo questions: the photos are JPEG files in the photo-questions folder
// (server only; credits in photo-questions/CREDITS.md). keepOrder: don't shuffle the answers (for "Picture A / B" answers).
// The answers are written with the RIGHT one at index `correct`.
const PHOTO_BANK = [
  { file: 'google.jpg', difficulty: 'm', keepOrder: true, correct: 0,
    question: 'Which picture shows the real Google logo?',
    answers: ['Picture A', 'Picture B', 'Both are real', 'Neither is real'] },
  { file: 'sport.jpg', difficulty: 'm', keepOrder: true, correct: 1,
    question: 'Which sport has the longer match, counting only pure playing time?',
    answers: ['A: Basketball', 'B: Ice hockey', 'They are exactly the same', 'Neither has a fixed playing time'] },
  { file: 'euro.jpg', difficulty: 'e', keepOrder: true, correct: 1,
    question: 'Which picture shows the real 200 euro note?',
    answers: ['Picture A', 'Picture B', 'Both are real', 'Neither is real'] },
  { file: 'celeb.jpg', difficulty: 'm', keepOrder: false, correct: 1,
    question: 'Which two celebrities are merged into one face in this picture?',
    answers: ['Megan Fox & Katy Perry', 'Angelina Jolie & Katy Perry', 'Angelina Jolie & Selena Gomez', 'Kim Kardashian & Dua Lipa'] },
  { file: 'fruit.jpg', difficulty: 'e', keepOrder: false, correct: 3,
    question: 'What is the name of this tropical fruit?',
    answers: ['Lychee', 'Passion fruit', 'Guava', 'Dragon fruit'] },
  // From Wikimedia Commons (free licences, credits in photo-questions/CREDITS.md)
  { file: 'london.jpg', difficulty: 'e', keepOrder: false, correct: 0,
    question: 'In which city is this bridge?',
    answers: ['London', 'Paris', 'Amsterdam', 'Prague'] },
  { file: 'rio.jpg', difficulty: 'e', keepOrder: false, correct: 0,
    question: 'In which city does this statue stand?',
    answers: ['Rio de Janeiro', 'São Paulo', 'Lisbon', 'Buenos Aires'] },
  { file: 'neuschwanstein.jpg', difficulty: 'm', keepOrder: false, correct: 0,
    question: 'In which country is this fairytale castle?',
    answers: ['Germany', 'Austria', 'Switzerland', 'France'] },
  { file: 'kualalumpur.jpg', difficulty: 'm', keepOrder: false, correct: 0,
    question: 'In which city are these famous twin towers?',
    answers: ['Kuala Lumpur', 'Singapore', 'Dubai', 'Shanghai'] },
  { file: 'sydney.jpg', difficulty: 'm', keepOrder: false, correct: 0,
    question: 'This is a close-up of a famous building. In which city is it?',
    answers: ['Sydney', 'Dubai', 'Singapore', 'Los Angeles'] },
  { file: 'barcelona.jpg', difficulty: 'h', keepOrder: false, correct: 0,
    question: 'This is the ceiling of a famous church. In which city is it?',
    answers: ['Barcelona', 'Madrid', 'Rome', 'Lisbon'] },
  // Famous paintings (public domain, from Wikimedia Commons)
  { file: 'monalisa.jpg', difficulty: 'e', keepOrder: false, correct: 0,
    question: 'Who painted this?',
    answers: ['Leonardo da Vinci', 'Michelangelo', 'Raphael', 'Rembrandt'] },
  { file: 'scream.jpg', difficulty: 'm', keepOrder: false, correct: 0,
    question: 'Who painted this famous painting, "The Scream"?',
    answers: ['Edvard Munch', 'Vincent van Gogh', 'Pablo Picasso', 'Salvador Dalí'] },
  { file: 'pearl.jpg', difficulty: 'm', keepOrder: false, correct: 0,
    question: 'What is the name of this painting?',
    answers: ['Girl with a Pearl Earring', 'The Milkmaid', 'Mona Lisa', 'Girl with a Blue Scarf'] },
  { file: 'wave.jpg', difficulty: 'm', keepOrder: false, correct: 0,
    question: 'From which country does this famous artwork come?',
    answers: ['Japan', 'China', 'South Korea', 'Vietnam'] },
  { file: 'kiss.jpg', difficulty: 'h', keepOrder: false, correct: 0,
    question: 'Who painted "The Kiss"?',
    answers: ['Gustav Klimt', 'Claude Monet', 'Edvard Munch', 'Henri Matisse'] },
  { file: 'venus.jpg', difficulty: 'h', keepOrder: false, correct: 0,
    question: 'Who painted "The Birth of Venus"?',
    answers: ['Sandro Botticelli', 'Leonardo da Vinci', 'Michelangelo', 'Rembrandt'] },
  // Christmas food (Wikimedia Commons)
  { file: 'panettone.jpg', difficulty: 'm', keepOrder: false, correct: 0,
    question: 'From which country does this Christmas cake come?',
    answers: ['Italy', 'Germany', 'France', 'Spain'] },
  { file: 'buche.jpg', difficulty: 'e', keepOrder: false, correct: 0,
    question: 'What is this Christmas cake called?',
    answers: ['Bûche de Noël (Yule log)', 'Stollen', 'Panettone', 'Christmas pudding'] },
  { file: 'pudding.jpg', difficulty: 'm', keepOrder: false, correct: 0,
    question: 'What is this dessert called?',
    answers: ['Christmas pudding', 'Chocolate lava cake', 'Brownie', 'Black Forest cake'] },
  { file: 'mincepies.jpg', difficulty: 'm', keepOrder: false, correct: 0,
    question: 'What are these British Christmas treats called?',
    answers: ['Mince pies', 'Scones', 'Custard tarts', 'Cupcakes'] },
];
// A photo as a data URL, the same format as a picture uploaded in the editor.
function photoDataUrl(file) {
  return 'data:image/jpeg;base64,' + fs.readFileSync(path.join(__dirname, 'photo-questions', file)).toString('base64');
}
const PICTURE_ROUND_TITLE = 'Picture Round 📸';

// Most Likely To: written as the end of "Who is most likely to …?".
// Three flavours, so a quiz gets a mix: normal, funny and spicy.
const VOTE_BANK = {
  normal: [
    'become famous',
    'become a millionaire',
    'move abroad for good',
    'run a marathon',
    'get married first',
    'have the most kids',
    'start their own business',
    'remember everyone\'s birthday',
    'host the best party of the year',
    'give the best Christmas presents',
    'win this quiz',
    'become an influencer',
    'travel the world on their own',
    'end up with five cats',
    'write a book',
    'become prime minister',
    'cry during a Christmas movie',
    'know every word of "All I Want for Christmas Is You"',
    'survive a zombie apocalypse',
    'still be friends with everyone here in 20 years',
    'leave a party without saying goodbye',
    'put up their Christmas tree in October',
  ],
  funny: [
    'fall asleep first tonight',
    'trip over absolutely nothing',
    'get lost with Google Maps open',
    'talk to animals like they\'re people',
    'laugh at their own jokes before the punchline',
    'burn the Christmas dinner',
    'eat all the Christmas cookies before Christmas',
    'forget the name of someone they just met',
    'still secretly believe in Santa',
    're-gift a present they got last year',
    'buy all their presents on 24 December',
    'be the first to die in a horror movie',
    'take 100 selfies to get one good one',
    'send a five-minute voice message',
    'get banned from game night',
    'sing karaoke without being asked',
    'have 300 unread messages right now',
    'fall for a scam phone call',
    'set off the smoke alarm while cooking',
    'become a meme',
    'watch Christmas movies in July',
    'always have 1% battery',
    'get a tattoo they regret',
    'lose their keys tonight',
    'be late to their own wedding',
    'spend all their money on food delivery',
    'go on a TV dating show',
    'talk their way out of a parking ticket',
    'cheat at a board game',
    'eat someone else\'s food from the fridge',
    'secretly hate Christmas music',
    'wear a Christmas jumper all of December',
  ],
  spicy: [
    'kiss someone under the mistletoe tonight',
    'text their ex tonight',
    'have a secret crush in this room',
    'slide into a celebrity\'s DMs',
    'go on a date with someone from a dating app this week',
    'hook up with someone at a Christmas party',
    'have the most embarrassing search history',
    'have the wildest night-out story',
    'lie about their age to get in somewhere',
    'go skinny dipping',
    'send a flirty text to the wrong person',
    'have a secret second Instagram account',
    'stalk someone\'s ex on social media',
    'get back together with an ex',
    'fall in love on holiday',
    'have the most dating apps on their phone',
    'flirt their way to a free drink',
    'get kicked out of a bar',
    'wake up somewhere without knowing how they got there',
    'be the last one standing at the afterparty',
    'do the walk of shame on Christmas morning',
    'start drama at this party',
    'read someone else\'s messages',
    'say "I love you" first',
    'ghost someone after a great date',
    'lie on their CV',
    'marry someone they met less than a month ago',
  ],
};

// ---------- Making a random quiz ----------

// Shuffle a copy of a list (Fisher–Yates, like loadQuiz in game.js).
function shuffled(list, random) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const FIRST_TITLE = 'Warm-up 🔥';
const ROUND_TITLES = ['Jingle Brains', 'Sleigh All Day', 'Merry & Bright', 'Snowball Fight',
  'Tinsel Trouble', 'Mistletoe Madness', 'The Elf Exam', 'Reindeer Games', 'Frosty Facts', 'Deck the Brains'];
const FINAL_TITLE = 'The Grand Finale 🎁';

// Pick `count` items: unused ones first (in random order), then used ones.
function pickPreferUnused(list, count, isUsed, random) {
  const fresh = shuffled(list.filter((item) => !isUsed(item)), random);
  const old = shuffled(list.filter((item) => isUsed(item)), random);
  return fresh.concat(old).slice(0, count);
}

// count: total questions (a multiple of 4: each round = 3 quiz + 1 Most Likely To).
// avoid: question texts already played (from the admin's browser); they're
// only used again when the bank runs out.
// Returns { name, rounds } in the same format as a quiz from the editor.
function makeRandomQuiz(count, avoid = [], random = Math.random) {
  const played = new Set(avoid);
  const roundCount = count / 4;
  const quizCount = roundCount * 3;
  // With 3 or more rounds, the round before the finale is a Picture Round.
  const hasPictureRound = roundCount >= 3;
  const normalCount = quizCount - (hasPictureRound ? 3 : 0);

  // Every quiz question with its category, as { category, difficulty, row }.
  const all = [];
  for (const [category, rows] of Object.entries(QUIZ_BANK)) {
    for (const row of rows) all.push({ category, difficulty: row[0], row, key: row[1] });
  }
  // Flags join the other categories (about 1 in 10 non-Christmas questions).
  // They all have the same question text, so their "played" key is the country.
  for (const [difficulty, country, ...wrong] of FLAG_BANK) {
    all.push({ category: 'Flags', difficulty, row: [difficulty, FLAG_QUESTION, country, ...wrong], key: 'flag:' + country, picture: () => FLAGS[country]() });
  }
  // Country outlines: also non-Christmas, also keyed by country.
  for (const [difficulty, country, ...wrong] of OUTLINE_BANK) {
    all.push({ category: 'Shapes', difficulty, row: [difficulty, OUTLINE_QUESTION, country, ...wrong], key: 'shape:' + country, picture: () => outlinePicture(country) });
  }
  // Count-it puzzles are Christmas drawings, so they count as Christmas questions.
  for (const [difficulty, question, right, ...rest] of COUNT_BANK) {
    const wrong = rest.slice(0, 3), draw = rest[3];
    all.push({ category: 'Christmas', difficulty, row: [difficulty, question, right, ...wrong], key: question, picture: draw });
  }
  // Photos only appear in the Picture Round, so they're kept apart from `all`.
  const photos = PHOTO_BANK.map((photo) => {
    const right = photo.answers[photo.correct];
    const wrong = photo.answers.filter((answer, index) => index !== photo.correct);
    return { category: 'Photos', difficulty: photo.difficulty, row: [photo.difficulty, photo.question, right, ...wrong],
      key: 'photo:' + photo.file, photo };
  });
  const isUsed = (item) => played.has(item.key);

  // The Picture Round: unplayed photos first, then unplayed drawings (flags,
  // shapes, count puzzles), and only then ones that were played before.
  let pictureQuestions = [];
  if (hasPictureRound) {
    const drawings = all.filter((item) => item.picture);
    pictureQuestions = [
      ...shuffled(photos.filter((item) => !isUsed(item)), random),
      ...shuffled(drawings.filter((item) => !isUsed(item)), random),
      ...shuffled(photos.filter(isUsed), random),
      ...shuffled(drawings.filter(isUsed), random),
    ].slice(0, 3);
  }
  // The other rounds never repeat a question from the Picture Round.
  const rest = all.filter((item) => !pictureQuestions.includes(item));

  // About 50% easy, 35% medium, 15% hard (a party, not an exam).
  const hardCount = Math.round(normalCount * 0.15);
  const easyCount = Math.round(normalCount * 0.5);
  const mediumCount = normalCount - hardCount - easyCount;
  // Per difficulty: about 1 in 3 is a Christmas question, the rest comes from
  // all the other categories. Easy first, hard last: early rounds are easier.
  const picked = [];
  for (const [difficulty, amount] of [['e', easyCount], ['m', mediumCount], ['h', hardCount]]) {
    const christmasAmount = Math.round(amount / 3);
    const level = rest.filter((q) => q.difficulty === difficulty);
    const group = [
      ...pickPreferUnused(level.filter((q) => q.category === 'Christmas'), christmasAmount, isUsed, random),
      ...pickPreferUnused(level.filter((q) => q.category !== 'Christmas'), amount - christmasAmount, isUsed, random),
    ];
    picked.push(...shuffled(group, random)); // mix Christmas in, instead of all at the start
  }

  // Most Likely To: take turns between normal, funny and spicy (random start).
  const flavours = shuffled(Object.keys(VOTE_BANK), random);
  const votePools = {};
  for (const flavour of flavours) {
    votePools[flavour] = pickPreferUnused(VOTE_BANK[flavour], roundCount, (text) => played.has(voteText(text)), random);
  }
  const votes = [];
  for (let i = 0; i < roundCount; i++) {
    votes.push(voteText(votePools[flavours[i % flavours.length]][Math.floor(i / flavours.length)]));
  }

  // Build the rounds: 3 quiz questions + 1 vote each. The answers are shuffled
  // so the right one isn't always A.
  const titles = shuffled(ROUND_TITLES, random);
  const rounds = [];
  const pictureRoundIndex = hasPictureRound ? roundCount - 2 : -1; // just before the finale
  let next = 0; // the next unused question in `picked`
  for (let r = 0; r < roundCount; r++) {
    const isLast = r === roundCount - 1 && roundCount > 1;
    let items;
    if (r === pictureRoundIndex) {
      items = pictureQuestions;
    } else {
      items = picked.slice(next, next + 3);
      next += 3;
    }
    const questions = items.map(({ row, key, picture, photo }) => {
      const [, question, right, ...wrong] = row;
      const answers = photo && photo.keepOrder ? photo.answers.slice() : shuffled([right, ...wrong], random);
      // bankKey: what the admin remembers as "played". pictureSvg: a drawing
      // (flag, country shape, puzzle), which the admin's browser turns into
      // the question's picture.
      const result = { type: 'quiz', question, answers, correct: answers.indexOf(right), bankKey: key };
      if (picture) result.pictureSvg = picture();
      if (photo) result.image = photoDataUrl(photo.file);
      return result;
    });
    questions.push({ type: 'vote', question: votes[r] });
    const title = isLast ? FINAL_TITLE : r === 0 ? FIRST_TITLE : r === pictureRoundIndex ? PICTURE_ROUND_TITLE : titles[(r - 1) % titles.length];
    rounds.push({ title, double: isLast, questions });
  }
  const everything = all.concat(photos);
  return { rounds, freshLeft: everything.filter((item) => !isUsed(item)).length - quizCount };
}

function voteText(ending) {
  return `Who is most likely to ${ending}?`;
}

// How many questions the bank holds (shown on /admin).
function bankSize() {
  let quiz = 0;
  for (const rows of Object.values(QUIZ_BANK)) quiz += rows.length;
  quiz += FLAG_BANK.length + OUTLINE_BANK.length + COUNT_BANK.length + PHOTO_BANK.length;
  let vote = 0;
  for (const list of Object.values(VOTE_BANK)) vote += list.length;
  return { quiz, vote };
}

module.exports = { QUIZ_BANK, VOTE_BANK, FLAG_BANK, OUTLINE_BANK, PHOTO_BANK, makeRandomQuiz, bankSize };

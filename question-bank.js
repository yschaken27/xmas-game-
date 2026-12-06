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
    ['m', 'In "The Twelve Days of Christmas", what is given on the eighth day?', 'Eight maids a-milking', 'Eight lords a-leaping', 'Eight drummers drumming', 'Eight swans a-swimming'],
    ['m', 'In which year was "Last Christmas" by Wham! released?', '1984', '1979', '1990', '1995'],
    ['m', 'Which band recorded "Fairytale of New York" with Kirsty MacColl?', 'The Pogues', 'U2', 'The Cure', 'Oasis'],
    ['m', 'Who sang "Driving Home for Christmas"?', 'Chris Rea', 'Elton John', 'Phil Collins', 'Rod Stewart'],
    ['m', 'Who sang the original "Rockin\' Around the Christmas Tree" (1958)?', 'Brenda Lee', 'Dolly Parton', 'Elvis Presley', 'Doris Day'],
    ['m', 'Who wrote and sang "Feliz Navidad"?', 'José Feliciano', 'Ricky Martin', 'Julio Iglesias', 'Luis Fonsi'],
    ['m', 'Who released "Santa Tell Me" in 2014?', 'Ariana Grande', 'Taylor Swift', 'Selena Gomez', 'Dua Lipa'],
    ['m', 'Who released the Christmas song "Mistletoe" in 2011?', 'Justin Bieber', 'Shawn Mendes', 'Ed Sheeran', 'Harry Styles'],
    ['m', 'Who sang "Underneath the Tree"?', 'Kelly Clarkson', 'P!nk', 'Carrie Underwood', 'Katy Perry'],
    ['m', 'Who released "Christmas Tree Farm" in 2019?', 'Taylor Swift', 'Billie Eilish', 'Lana Del Rey', 'Halsey'],
    ['m', 'In "Love Actually", what does Mark use to declare his love at the door?', 'Cue cards', 'A guitar', 'A boombox', 'A bunch of roses'],
    ['m', 'Which actor plays the Prime Minister in "Love Actually"?', 'Hugh Grant', 'Colin Firth', 'Alan Rickman', 'Bill Nighy'],
    ['m', 'In which building does "Die Hard" take place?', 'Nakatomi Plaza', 'Trump Tower', 'The Empire State Building', 'The Pentagon'],
    ['m', 'Which actor stars in "Jingle All the Way"?', 'Arnold Schwarzenegger', 'Sylvester Stallone', 'Bruce Willis', 'Jim Carrey'],
    ['m', 'In "The Polar Express", what is the first gift of Christmas?', 'A sleigh bell', 'A train ticket', 'A snow globe', 'A teddy bear'],
    ['m', 'Which country gives London a Christmas tree for Trafalgar Square every year?', 'Norway', 'Sweden', 'Denmark', 'Finland'],
    ['m', 'In Germany, when are Christmas presents usually opened?', '24 December', '25 December', '26 December', '6 January'],
    ['m', 'In which country is eating KFC a Christmas tradition?', 'Japan', 'South Korea', 'Brazil', 'Australia'],
    ['m', 'From which country does Sinterklaas arrive by steamboat?', 'Spain', 'Turkey', 'Italy', 'Portugal'],
    ['m', 'In which country was "Silent Night" first performed, in 1818?', 'Austria', 'Germany', 'Switzerland', 'Poland'],
    ['m', 'What does the X in "Xmas" come from?', 'The Greek letter for Christ', 'A kiss', 'The word "extra"', 'The Roman numeral 10'],
    ['m', 'Which of these was NOT one of Santa\'s original eight reindeer?', 'Rudolph', 'Dasher', 'Cupid', 'Donner'],
    ['m', 'How many reindeer pull Santa\'s sleigh, including Rudolph?', '9', '8', '10', '12'],
    ['m', 'Who composed the ballet "The Nutcracker"?', 'Tchaikovsky', 'Mozart', 'Beethoven', 'Bach'],
    ['m', 'How many points does a snowflake usually have?', '6', '5', '8', '4'],
    ['m', 'In which town does Jack Skellington live?', 'Halloween Town', 'Christmas Town', 'Spooky Town', 'Pumpkin Town'],
    ['m', 'In "The Holiday", in which country is Kate Winslet\'s cottage?', 'England', 'Ireland', 'Scotland', 'France'],
    ['m', 'Which horned creature punishes naughty children in Alpine folklore?', 'Krampus', 'The Grinch', 'A Gremlin', 'A Troll'],
    ['m', 'What is a baby reindeer called?', 'A calf', 'A kit', 'A foal', 'A cub'],
    ['m', 'Which reindeer grow antlers?', 'Both males and females', 'Only males', 'Only females', 'Only old ones'],
    ['m', 'In which country did gingerbread houses become popular?', 'Germany', 'France', 'USA', 'Sweden'],
    ['m', 'What is the name of Bob Cratchit\'s sick son in "A Christmas Carol"?', 'Tiny Tim', 'Little John', 'Small Sam', 'Wee Willie'],
    ['m', 'Who plays Santa in "The Santa Clause"?', 'Tim Allen', 'Steve Martin', 'Chevy Chase', 'Robin Williams'],
    ['m', 'Which song starts with "Chestnuts roasting on an open fire"?', 'The Christmas Song', 'White Christmas', 'Let It Snow!', 'Jingle Bell Rock'],
    ['m', '"Do They Know It\'s Christmas?" (1984) was recorded by which charity supergroup?', 'Band Aid', 'Live Aid', 'USA for Africa', 'Comic Relief'],
    ['m', 'Which former Beatle released "Wonderful Christmastime"?', 'Paul McCartney', 'John Lennon', 'Ringo Starr', 'George Harrison'],
    ['m', 'Which red Christmas plant comes originally from Mexico?', 'Poinsettia', 'Holly', 'Mistletoe', 'Amaryllis'],
    ['h', 'How many gifts are given in total in "The Twelve Days of Christmas"?', '364', '78', '144', '300'],
    ['h', 'In which US state is the town called North Pole?', 'Alaska', 'Minnesota', 'Maine', 'Montana'],
    ['h', 'In which year was the first commercial Christmas card sent, in England?', '1843', '1765', '1901', '1920'],
    ['h', 'In which country did the Advent wreath tradition start?', 'Germany', 'Italy', 'Ireland', 'Sweden'],
    ['h', 'What is the main character of "It\'s a Wonderful Life" called?', 'George Bailey', 'George Banks', 'John Smith', 'Bob Kringle'],
    ['h', 'What is the family name in "National Lampoon\'s Christmas Vacation"?', 'Griswold', 'Simpson', 'McCallister', 'Johnson'],
    ['h', 'In which country is the giant straw Gävle Goat often set on fire?', 'Sweden', 'Norway', 'Germany', 'Canada'],
    ['h', 'How many Yule Lads bring gifts in Iceland?', '13', '12', '7', '24'],
    ['h', 'In Italy, which old witch brings presents on 6 January?', 'La Befana', 'La Strega', 'Baba Yaga', 'Krampa'],
    ['h', 'Which Christmas decoration was first made of real silver?', 'Tinsel', 'Baubles', 'Fairy lights', 'Garlands'],
    ['h', 'Who banned Christmas celebrations in England in the 1640s–50s?', 'The Puritans under Oliver Cromwell', 'Henry VIII', 'Queen Victoria', 'William the Conqueror'],
    ['h', 'In which year did "All I Want for Christmas Is You" first hit No. 1 in the US?', '2019', '1994', '2004', '2012'],
    ['h', 'What is Santa\'s postal code in Canada?', 'H0H 0H0', 'N0R 7H', 'XM4 5S', 'SAN 7A'],
    ['h', 'Rudolph was invented in 1939 to promote what kind of company?', 'A department store', 'A car company', 'A bank', 'A cola company'],
    ['h', 'In which decade did Coca-Cola start its famous Santa Claus ads?', '1930s', '1960s', '1900s', '1980s'],
    ['h', 'Who sang "Jingle Bell Rock" (1957)?', 'Bobby Helms', 'Elvis Presley', 'Chuck Berry', 'Buddy Holly'],
    ['h', 'Which band sang "Merry Xmas Everybody" (1973)?', 'Slade', 'Wizzard', 'Queen', 'ABBA'],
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
    ['m', 'Which of these DJs is Dutch?', 'Martin Garrix', 'Calvin Harris', 'David Guetta', 'Avicii'],
    ['m', 'Which country was DJ Avicii from?', 'Sweden', 'Norway', 'Netherlands', 'Denmark'],
    ['m', 'Which country is Drake from?', 'Canada', 'USA', 'UK', 'Jamaica'],
    ['m', 'Which island is Rihanna from?', 'Barbados', 'Jamaica', 'Trinidad', 'The Bahamas'],
    ['m', 'Who released "Thank U, Next"?', 'Ariana Grande', 'Halsey', 'Camila Cabello', 'Normani'],
    ['m', 'Who sang "Despacito" (with Daddy Yankee)?', 'Luis Fonsi', 'Bad Bunny', 'J Balvin', 'Ricky Martin'],
    ['m', 'Which Dutch singer won Eurovision 2019 with "Arcade"?', 'Duncan Laurence', 'Joost Klein', 'Douwe Bob', 'Waylon'],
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
    ['h', 'Which band made the album "The Dark Side of the Moon"?', 'Pink Floyd', 'Led Zeppelin', 'The Who', 'Genesis'],
    ['h', 'From which city are the Arctic Monkeys?', 'Sheffield', 'Manchester', 'Leeds', 'Liverpool'],
    ['h', 'In which year did Spotify launch?', '2008', '2003', '2012', '2015'],
    ['h', 'How many symphonies did Beethoven complete?', '9', '5', '12', '21'],
    ['h', 'Which instrument did jazz legend Louis Armstrong famously play?', 'Trumpet', 'Saxophone', 'Piano', 'Drums'],
    ['h', 'Which Queen song was used for the title of a 2018 biopic?', 'Bohemian Rhapsody', 'We Will Rock You', 'Don\'t Stop Me Now', 'Under Pressure'],
    ['h', 'Which rapper\'s debut album is "Good Kid, M.A.A.D City"?', 'Kendrick Lamar', 'J. Cole', 'Tyler, the Creator', 'Childish Gambino'],
    ['h', 'Who was the drummer of The Beatles?', 'Ringo Starr', 'George Harrison', 'Paul McCartney', 'Pete Townshend'],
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
    ['h', 'What did Netflix start as in 1997?', 'A DVD-by-mail rental service', 'A video game company', 'A TV channel', 'A social network'],
    ['h', 'Which film has the line "Here\'s looking at you, kid"?', 'Casablanca', 'Gone with the Wind', 'Citizen Kane', 'The Godfather'],
    ['h', 'Which actor voices Woody in "Toy Story"?', 'Tom Hanks', 'Tim Allen', 'Billy Crystal', 'Robin Williams'],
    ['h', 'Which film has the line "You can\'t handle the truth!"?', 'A Few Good Men', 'Top Gun', 'The Firm', 'Jerry Maguire'],
    ['h', 'Where do Lorelai and Rory get their coffee in "Gilmore Girls"?', 'Luke\'s Diner', 'Central Perk', 'Monk\'s Café', 'The Max'],
    ['h', 'Which Studio Ghibli film features a bathhouse for spirits?', 'Spirited Away', 'My Neighbor Totoro', 'Howl\'s Moving Castle', 'Princess Mononoke'],
    ['h', 'Who played Hermione Granger in the Harry Potter films?', 'Emma Watson', 'Emma Stone', 'Emma Roberts', 'Bonnie Wright'],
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
    ['m', 'What is the capital of the Netherlands?', 'Amsterdam', 'The Hague', 'Rotterdam', 'Utrecht'],
    ['m', 'What is the capital of New Zealand?', 'Wellington', 'Auckland', 'Christchurch', 'Queenstown'],
    ['m', 'Which very salty lake lies between Israel and Jordan?', 'The Dead Sea', 'The Red Sea', 'The Caspian Sea', 'Lake Victoria'],
    ['m', 'In which country is Machu Picchu?', 'Peru', 'Chile', 'Mexico', 'Bolivia'],
    ['m', 'Which country gave the Statue of Liberty to the USA?', 'France', 'United Kingdom', 'Italy', 'Spain'],
    ['h', 'Which African country used to be called Abyssinia?', 'Ethiopia', 'Kenya', 'Somalia', 'Sudan'],
    ['h', 'What is the capital of Switzerland?', 'Bern', 'Zurich', 'Geneva', 'Basel'],
    ['h', 'Through how many countries does the Danube flow?', '10', '4', '7', '13'],
    ['h', 'What is the capital of Morocco?', 'Rabat', 'Marrakech', 'Casablanca', 'Fez'],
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
    ['h', 'What does DNA stand for?', 'Deoxyribonucleic acid', 'Dinitrogen acid', 'Dynamic nuclear atom', 'Double neutral acid'],
    ['h', 'How fast does light travel, roughly?', '300,000 km per second', '30,000 km per second', '3,000 km per second', '3 million km per second'],
    ['h', 'Which element has the chemical symbol K?', 'Potassium', 'Krypton', 'Calcium', 'Carbon'],
    ['h', 'Which planet spins on its side?', 'Uranus', 'Neptune', 'Saturn', 'Venus'],
    ['h', 'What is the most common gas in the air we breathe?', 'Nitrogen', 'Oxygen', 'Carbon dioxide', 'Hydrogen'],
    ['h', 'What is the only mammal that can truly fly?', 'The bat', 'The flying squirrel', 'The sugar glider', 'The colugo'],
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
    ['h', 'Which pasta shape is named after "little ears"?', 'Orecchiette', 'Farfalle', 'Fusilli', 'Penne'],
    ['h', 'Which bean is miso made from?', 'Soybean', 'Kidney bean', 'Black bean', 'Mung bean'],
    ['h', 'Which grain is used to make Scotch malt whisky?', 'Barley', 'Wheat', 'Rye', 'Corn'],
    ['h', 'From which fruit is the drink calvados made?', 'Apple', 'Pear', 'Plum', 'Cherry'],
  ],

  'Sports': [
    ['e', 'How many players does a football (soccer) team have on the field?', '11', '10', '12', '9'],
    ['e', 'Which country won the 2022 FIFA World Cup?', 'Argentina', 'France', 'Brazil', 'Croatia'],
    ['e', 'Which sport is played at Wimbledon?', 'Tennis', 'Golf', 'Cricket', 'Polo'],
    ['e', 'Which Dutch driver became Formula 1 world champion several times?', 'Max Verstappen', 'Lando Norris', 'Charles Leclerc', 'Nyck de Vries'],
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
    ['h', 'How many players does a rugby union team have on the field?', '15', '11', '13', '12'],
    ['h', 'Which country won the very first FIFA World Cup, in 1930?', 'Uruguay', 'Brazil', 'Italy', 'Argentina'],
    ['h', 'In snooker, how many points is the black ball worth?', '7', '5', '6', '10'],
    ['h', 'In which sport is the Stanley Cup awarded?', 'Ice hockey', 'Baseball', 'Basketball', 'American football'],
    ['h', 'How many players are on the court per team in volleyball?', '6', '5', '7', '4'],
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
    ['h', 'Who invented the World Wide Web?', 'Tim Berners-Lee', 'Bill Gates', 'Steve Wozniak', 'Alan Turing'],
    ['h', 'Which newspaper bought the word game Wordle?', 'The New York Times', 'The Guardian', 'The Washington Post', 'The Times'],
    ['h', 'Which Pokémon is number 1 in the Pokédex?', 'Bulbasaur', 'Pikachu', 'Charmander', 'Mew'],
    ['h', 'In which country was Tetris invented?', 'Soviet Union', 'Japan', 'USA', 'Germany'],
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
    ['m', 'Which treaty officially ended the First World War, in 1919?', 'Treaty of Versailles', 'Treaty of Paris', 'Treaty of Rome', 'Treaty of Utrecht'],
    ['m', 'Who was the first person in space?', 'Yuri Gagarin', 'Neil Armstrong', 'John Glenn', 'Alan Shepard'],
    ['m', 'Whose almost untouched tomb was found in Egypt in 1922?', 'Tutankhamun', 'Ramses II', 'Cleopatra', 'Khufu'],
    ['m', 'Which civilisation built Machu Picchu?', 'The Inca', 'The Maya', 'The Aztecs', 'The Olmecs'],
    ['m', 'Which US president gave the Gettysburg Address?', 'Abraham Lincoln', 'George Washington', 'Theodore Roosevelt', 'John F. Kennedy'],
    ['h', 'Who was the first emperor of Rome?', 'Augustus', 'Julius Caesar', 'Nero', 'Caligula'],
    ['h', 'Which of the Seven Wonders of the Ancient World is still standing?', 'The Great Pyramid of Giza', 'The Colossus of Rhodes', 'The Hanging Gardens of Babylon', 'The Lighthouse of Alexandria'],
    ['h', 'Which country was the first to give all women the vote, in 1893?', 'New Zealand', 'USA', 'United Kingdom', 'Sweden'],
    ['h', 'In which year did the Chernobyl disaster happen?', '1986', '1979', '1991', '1984'],
    ['h', 'In which year did the Mayflower sail to America?', '1620', '1492', '1776', '1588'],
    ['h', 'Which Italian leader was called "Il Duce"?', 'Benito Mussolini', 'Giuseppe Garibaldi', 'Silvio Berlusconi', 'Victor Emmanuel III'],
  ],

  'The Netherlands': [
    ['e', 'How many provinces does the Netherlands have?', '12', '10', '11', '13'],
    ['e', 'What are the colours of the Dutch flag, from top to bottom?', 'Red, white, blue', 'Blue, white, red', 'Orange, white, blue', 'Red, white, red'],
    ['e', 'Which Dutch painter made "The Night Watch"?', 'Rembrandt', 'Vermeer', 'Van Gogh', 'Mondriaan'],
    ['e', 'Which Dutch painter cut off part of his own ear?', 'Vincent van Gogh', 'Rembrandt', 'Johannes Vermeer', 'Piet Mondriaan'],
    ['e', 'In which city is the Rijksmuseum?', 'Amsterdam', 'Rotterdam', 'The Hague', 'Utrecht'],
    ['e', 'In which city is the Erasmus Bridge?', 'Rotterdam', 'Amsterdam', 'Nijmegen', 'Arnhem'],
    ['e', 'What is the Dutch national anthem called?', 'Het Wilhelmus', 'Het Oranjelied', 'Wien Neêrlands Bloed', 'Mijn Nederland'],
    ['e', 'In which year was the Netherlands liberated at the end of the war?', '1945', '1944', '1940', '1946'],
    ['e', 'What is the Dutch king called?', 'Willem-Alexander', 'Willem-Frederik', 'Claus', 'Bernhard'],
    ['e', 'What are the chocolate sprinkles Dutch people eat on bread called?', 'Hagelslag', 'Muisjes', 'Vlokken', 'Spikkels'],
    ['e', 'Which football club plays its home games in the Johan Cruijff ArenA?', 'Ajax', 'Feyenoord', 'PSV', 'AZ'],
    ['e', 'Which Dutch beer brand has a red star in its logo?', 'Heineken', 'Grolsch', 'Bavaria', 'Amstel'],
    ['e', 'With which song did Joost Klein represent the Netherlands at Eurovision 2024?', 'Europapa', 'Arcade', 'Calm After the Storm', 'Birth of a New Age'],
    ['m', 'In which city is the Dom Tower?', 'Utrecht', 'Den Bosch', 'Groningen', 'Haarlem'],
    ['m', 'What is the capital of Friesland?', 'Leeuwarden', 'Sneek', 'Heerenveen', 'Groningen'],
    ['m', 'What is the capital of Gelderland?', 'Arnhem', 'Nijmegen', 'Apeldoorn', 'Zutphen'],
    ['m', 'What is the capital of Limburg?', 'Maastricht', 'Venlo', 'Roermond', 'Heerlen'],
    ['m', 'Which dyke connects North Holland with Friesland?', 'The Afsluitdijk', 'The Houtribdijk', 'The Oosterscheldekering', 'The Deltadijk'],
    ['m', 'In which city does the Dutch government sit?', 'The Hague', 'Amsterdam', 'Utrecht', 'Rotterdam'],
    ['m', 'The Elfstedentocht skating tour goes through which province?', 'Friesland', 'Groningen', 'Drenthe', 'Overijssel'],
    ['m', 'Which Dutch city is known as the "City of Light"?', 'Eindhoven', 'Amsterdam', 'Delft', 'Leiden'],
    ['m', 'Which province was created in 1986?', 'Flevoland', 'Zeeland', 'Drenthe', 'Utrecht'],
    ['m', 'Which queen stepped down in 2013 so her son could become king?', 'Beatrix', 'Juliana', 'Wilhelmina', 'Máxima'],
    ['m', 'In which year did the Netherlands become European football champions?', '1988', '1974', '1978', '2010'],
    ['m', 'Who created the little rabbit Miffy (Nijntje)?', 'Dick Bruna', 'Annie M.G. Schmidt', 'Anton Pieck', 'Marten Toonder'],
    ['m', 'In which city is the Peace Palace?', 'The Hague', 'Amsterdam', 'Utrecht', 'Leiden'],
    ['h', 'What is the highest point of the European Netherlands called?', 'Vaalserberg', 'Posbank', 'Sint-Pietersberg', 'Amerongse Berg'],
    ['h', 'Which Wadden island belongs to North Holland?', 'Texel', 'Vlieland', 'Ameland', 'Schiermonnikoog'],
    ['h', 'Which Dutch company makes the machines that make the world\'s computer chips?', 'ASML', 'Philips', 'NXP', 'TomTom'],
    ['h', 'Which river flows through Nijmegen?', 'Waal', 'Maas', 'IJssel', 'Lek'],
    ['h', 'Which Dutch artist painted "Girl with a Pearl Earring"?', 'Johannes Vermeer', 'Rembrandt', 'Frans Hals', 'Jan Steen'],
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
    ['h', 'Which video game has the famous line "The cake is a lie"?', 'Portal', 'Half-Life', 'Minecraft', 'The Sims'],
    ['h', 'The Ice Bucket Challenge (2014) raised money for research into which disease?', 'ALS', 'Cancer', 'Diabetes', 'Malaria'],
    ['h', 'Which company made Pokémon GO?', 'Niantic', 'Nintendo', 'Game Freak', 'Rovio'],
  ],
};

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

  // Every quiz question with its category, as { category, difficulty, row }.
  const all = [];
  for (const [category, rows] of Object.entries(QUIZ_BANK)) {
    for (const row of rows) all.push({ category, difficulty: row[0], row });
  }
  const isUsed = (item) => played.has(item.row[1]);

  // About 35% easy, 40% medium, 25% hard.
  const hardCount = Math.round(quizCount * 0.25);
  const easyCount = Math.round(quizCount * 0.35);
  const mediumCount = quizCount - hardCount - easyCount;
  // Per difficulty: about 1 in 3 is a Christmas question, the rest comes from
  // all the other categories. Easy first, hard last: early rounds are easier.
  const picked = [];
  for (const [difficulty, amount] of [['e', easyCount], ['m', mediumCount], ['h', hardCount]]) {
    const christmasAmount = Math.round(amount / 3);
    const level = all.filter((q) => q.difficulty === difficulty);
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
  for (let r = 0; r < roundCount; r++) {
    const isLast = r === roundCount - 1 && roundCount > 1;
    const questions = picked.slice(r * 3, r * 3 + 3).map(({ row }) => {
      const [, question, right, ...wrong] = row;
      const answers = shuffled([right, ...wrong], random);
      return { type: 'quiz', question, answers, correct: answers.indexOf(right) };
    });
    questions.push({ type: 'vote', question: votes[r] });
    const title = isLast ? FINAL_TITLE : r === 0 ? FIRST_TITLE : titles[(r - 1) % titles.length];
    rounds.push({ title, double: isLast, questions });
  }
  return { rounds, freshLeft: all.filter((item) => !isUsed(item)).length - quizCount };
}

function voteText(ending) {
  return `Who is most likely to ${ending}?`;
}

// How many questions the bank holds (shown on /admin).
function bankSize() {
  let quiz = 0;
  for (const rows of Object.values(QUIZ_BANK)) quiz += rows.length;
  let vote = 0;
  for (const list of Object.values(VOTE_BANK)) vote += list.length;
  return { quiz, vote };
}

module.exports = { QUIZ_BANK, VOTE_BANK, makeRandomQuiz, bankSize };

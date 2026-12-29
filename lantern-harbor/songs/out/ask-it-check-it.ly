\version "2.24.3"
\language "english"
\header {
  title = "Ask It! Check It! Stop It! Own It!"
  subtitle = "Finale · the Four Rules of Words · stomp, clap, shout the answers"
  composer = "Words and music: Lantern Harbor"
  tagline = "Lantern Harbor · Soli Deo Gloria"
}
\paper { #(set-paper-size "letter") top-margin = 12 bottom-margin = 12 left-margin = 16 right-margin = 16
  ragged-last-bottom = ##t system-system-spacing.basic-distance = #16 }
chordsPart = \chordmode { d1 | d1 | g1 | g1 | a1 | a1 | b1:m | d1 | d1 | g4 a4 d2 | d1 | g4 a2. | g1 | e4:m a4 d2 | d4 g4 a4 d4 | g4 a4 d2 }
melody = { \clef treble \key d \major \time 4/4 \tempo 4 = 120  
  \sectionLabel \markup \bold "Call and response · leader asks, everyone shouts" fs'8 fs'8 fs'8 g'8 a'4 fs'4 | d''4 a'4 r2 | g'8 g'8 g'8 b'4. g'4 | d''4 b'4 r2 | a'8 a'8 cs''4 a'8 a'4. | e''4 cs''4 r2 | b'8 b'8 d''4 b'8 a'4. | d''4 d''4 r2 | \sectionLabel \markup \bold "Chorus · everyone" d''4 cs''8 b'8 a'8 b'4. | a'8 b'8 a'8 fs'8 e'8 d'4. | d''4 cs''8 b'8 a'8 b'4. | a'8 b'8 a'8 cs''8 b'8 a'4. | g'8 g'8 a'8 b'8 d''8 b'8 a'4 | fs'8 g'8 a'8 b'8 a'8 fs'4. | a'8 a'8 b'8 b'8 cs''8 cs''8 d''8 d''8 | a'8 b'8 a'8 fs'8 d'2 \bar "|." }
\score {
  <<
    \new ChordNames \chordsPart
    \new Staff { \new Voice = "mel" \melody }
    \new Lyrics \lyricsto "mel" { "Be" -- "fore" "you" "be" -- "lieve" "it?" "ASK" "IT!" "Be" -- "fore" "you" "share" "it?" "CHECK" "IT!" "If" "you" "start" -- "ed" "it?" "STOP" "IT!" "If" "you" "hurt" "some" -- "one?" "OWN" "IT!" "Words" "can" "sink" "a" "ship," "or" "words" "can" "bring" "it" "home!" "Words" "can" "build" "a" "bridge," "or" "leave" "a" "friend" "a" -- "lone!" "Sea" -- "son" "ev" -- "ery" "word" "with" "grace," "a" "pinch" "of" "salt" "will" "do!" "Ask" "it!" "Check" "it!" "Stop" "it!" "Own" "it!" "Let" "your" "words" "be" "true!" }
  >>
  \layout { indent = 0 \context { \Score \override SpacingSpanner.base-shortest-duration = #(ly:make-moment 1/16) } }
}

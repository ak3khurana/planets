\version "2.24.0"
\header {
  title = "In the Beginning"
  subtitle = "Memory Verse Song · Genesis 1:1 (KJV) · with Eb the elephant"
  composer = "Melody draft for the series composer"
  copyright = "Words: Genesis 1:1, King James Version (public domain in the US). Demo melody: free for the production to arrange."
  tagline = ##f
}
\paper { #(set-paper-size "letter") indent = 0 }

global = { \key g \major \time 4/4 \tempo "Stompy, joyful" 4 = 112 }

melody = \relative c' {
  \global
  \partial 4. d8 d8 g8 |
  b4 a4 r4^\markup { \bold "clap!" } r4^\markup { \bold "clap!" } |
  g4 a8 b8 c4 r8^\markup { \bold "clap!" } r8^\markup { \bold "clap!" } |
  r8 b8 d4 b4 r4^\markup { \bold "whoosh!" } |
  c8 b8 a4 r4^\markup { \bold "stomp!" } r4^\markup { \bold "stomp!" } |
  g8 a8 b4 a4 g4 |
  r2^\markup { \italic "(cheer!)" } r8 d8 d8 g8 |
  b4 a8 g4 a8 b8 c8 |
  b8 d4 b8 a8 b8 a4 ~ |
  a4 g2. \bar "|."
}

words = \lyricmode {
  In the be -- gin -- ning,
  God cre -- a -- ted,
  the hea -- ven,
  and the earth!
  Gen -- e -- sis one, one!
  In the be -- gin -- ning God cre -- a -- ted
  the hea -- ven and the earth! __ _
}

harmonies = \chordmode {
  \partial 4. r4.
  g1 | c1 | g1 | d1 | g2 d4 g4 | g1 |
  g2 c2 | g2 d2 | d4 g2. |
}

\score {
  <<
    \new ChordNames { \harmonies }
    \new Voice = "lead" { \melody }
    \new Lyrics \lyricsto "lead" { \words }
  >>
  \layout { }
}

\score {
  <<
    \new Staff \with { midiInstrument = "clarinet" } { \melody }
    \new Staff \with { midiInstrument = "acoustic grand" } {
      \global \chordmode { \partial 4. r4. g1 | c1 | g1 | d1 | g2 d4 g4 | g1 | g2 c2 | g2 d2 | d4 g2. | }
    }
    \new Staff \with { midiInstrument = "tuba" } {
      \global \clef bass \relative c {
        \partial 4. r4. | g4 d' g, d' | c4 g c g | g4 d' g, d' | d4 a d a |
        g4 d' d g, | g4 d' g, r | g4 d' c g | g4 d' d a | d4 g,2. |
      }
    }
  >>
  \midi { }
}

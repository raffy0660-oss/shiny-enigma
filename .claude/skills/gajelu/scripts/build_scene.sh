#!/bin/bash
# Assemble the episode scene page from its parts (head = renderer + world, post = grading, main = cast/acting/cameras)
cd "$(dirname "$0")/../web" && cat _head2.js _post2.js _main3.js > jagang9.html && echo "web/jagang9.html built"
